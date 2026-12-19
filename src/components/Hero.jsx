import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft, ArrowRight, ArrowDown, ArrowUpRight, CalendarDays, Heart, MapPin, Pause, Play, Wallet } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useFavorites } from "../context/FavoritesContext";
import { useToast } from "../context/ToastContext";
import { getPriceEstimate } from "../lib/pricing";

const featured = [2,1,12,3];
const pad = n => String(n).padStart(2,"0");

export default function Hero({places}) {
  const {t}=useTranslation();
  const {isFavorite,toggleFavorite}=useFavorites();
  const {showToast}=useToast();
  const reduced=useReducedMotion();
  const [index,setIndex]=useState(0);
  const [paused,setPaused]=useState(false);
  const [hover,setHover]=useState(false);
  const [phone,setPhone]=useState(()=>window.matchMedia("(max-width: 740px)").matches);
  useEffect(()=>{
    const mq=window.matchMedia("(max-width: 740px)");
    const update=()=>setPhone(mq.matches);
    mq.addEventListener("change",update);
    return ()=>mq.removeEventListener("change",update);
  },[]);
  const start=useRef(null);
  const slides=featured.map((id,art)=>({place:places.find(p=>p.id===id),art})).filter(s=>s.place);
  const count=slides.length;
  const active=index<count?index:0;
  useEffect(()=>{
    if(count<2||paused||hover||phone||reduced)return;
    const timer=setInterval(()=>{if(!document.hidden)setIndex(i=>(i+1)%count)},10000);
    return ()=>clearInterval(timer);
  },[count,paused,hover,phone,reduced]);
  if(!count)return null;
  const {place,art}=slides[active];
  const favorite=isFavorite(place.id);
  const price=getPriceEstimate(place.id);
  function select(i){
    setIndex((i+count)%count);
    setPaused(true);
  }
  function save(){
    const added=toggleFavorite(place.id);
    showToast(t(added?"fav.added":"fav.removed"),added?"success":"info");
  }
  return <section className="escape" data-art={art} aria-label={t("nav.destinations")}
    onFocus={e=>{if(e.target.matches(":focus-visible"))setPaused(true)}}
    onTouchCancel={()=>{start.current=null}}
    onTouchStart={e=>{start.current=e.touches.length===1?e.touches[0]:null}}
    onTouchEnd={e=>{
      if(!start.current)return;
      const dx=e.changedTouches[0].clientX-start.current.clientX;
      const dy=e.changedTouches[0].clientY-start.current.clientY;
      if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.3)select(active+(dx<0?1:-1));
      start.current=null;
    }}>
    <div className="escape-stage">
      <div className="escape-copy" onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)}>
        <div key={art} className="reveal" aria-live={phone?"polite":"off"}>
          <div className="escape-country"><MapPin size={17}/>{place.country}</div>
          <h1>{place.name}</h1>
          <p>{t("escape."+place.id)}</p>
          <div className="escape-meta">
            <span><CalendarDays size={18}/>{place.recommended_duration?.split(".")[0]}</span>
            <span><Wallet size={18}/> ≈ ${price.economy} {t("common.perDay")}</span>
          </div>
        </div>
        <div className="escape-actions">
          <Link to={"/places/"+place.id}>{t("common.explore")} <ArrowUpRight size={20}/></Link>
          <button onClick={save} aria-pressed={favorite} aria-label={t(favorite?"fav.remove":"common.favorite")}><Heart fill={favorite?"currentColor":"none"} size={21}/></button>
        </div>
      </div>
      <div className="island" aria-hidden="true">
        <div className="island-shadow"/>
        <div key={art} className="arrive"><img fetchPriority="high" src={"/escape-"+art+".webp"} alt=""/></div>
      </div>
      <div className="phone-dots" aria-hidden="true">
        {slides.map((s,i)=><i key={s.art} className={active===i?"current":""}/>)}
      </div>
      <div className="escape-rail">
        <b>{pad(active+1)}</b>
        <div><span style={{height:(active+1)*100/count+"%"}}/></div>
        {pad(count)}
        {!reduced&&<button aria-label={t(paused?"hero.play":"hero.pause")} onClick={()=>setPaused(!paused)}>{paused?<Play size={15}/>:<Pause size={15}/>}</button>}
      </div>
    </div>
    <div className="escape-controls">
      <div className="escape-arrows">
        <button aria-label={t("escape.prev")} onClick={()=>select(active-1)}><ArrowLeft/></button>
        <button aria-label={t("escape.next")} onClick={()=>select(active+1)}><ArrowRight/></button>
      </div>
      <div className="escape-picks">
        {slides.map((s,i)=><button key={s.art} onClick={()=>select(i)} aria-label={s.place.name} aria-pressed={active===i}>
          <img src={"/escape-"+s.art+".webp"} alt=""/>
          <span>{s.place.name}</span>
        </button>)}
      </div>
      <a href="#destinations">{t("nav.destinations")} <ArrowDown size={17}/></a>
    </div>
  </section>;
}
