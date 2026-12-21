import { lazy, Suspense, useEffect, useState, useSyncExternalStore, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Globe2,
  Images,
  ArrowRight,
  Search,
  ArrowUpRight,
} from "lucide-react";
import { getPriceEstimate } from "../lib/pricing";
import PlaceCard from "./PlaceCard";

import { matchesPlace, normalizeQuery } from "../lib/placeLocalization";
const Globe = lazy(() => import("./Globe"));

const phone = window.matchMedia("(max-width:740px)");
function subscribe(callback) {
  phone.addEventListener("change", callback);
  return () => phone.removeEventListener("change", callback);
}

const days = {
  2: [
    ["08:00","Fushimi Inari Taisha","Ворота Фусими Инари","Фусими Инари дарбазалары","Fushimi Inari gates"],
    ["13:00","Nishiki Market","Обед на рынке Нисики","Нисики базарында түшкү тамак","Lunch at Nishiki Market"],
    ["18:00","Hanamikoji Street Kyoto","Фонари на Ханамикодзи","Ханамикодзи көчөсүндөгү чырактар","Lanterns on Hanamikoji Street"]
  ],
  19: [
    ["09:00","Interlaken Ost","Вокзал Интерлакен-Ост","Интерлакен-Ост бекети","Interlaken Ost station"],
    ["11:00","Lauterbrunnen","Долина Лаутербруннен","Лаутербруннен өрөөнү","Lauterbrunnen valley"],
    ["15:00","Staubbach Falls","Водопад Штауббах","Штауббах шаркыратмасы","Staubbach Falls"]
  ],
  12: [
    ["06:00","Goreme Sunrise Point","Рассвет над Гёреме","Гөремеде таңдын атышы","Sunrise over Göreme"],
    ["10:00","Goreme Open Air Museum","Скальные церкви Гёреме","Гөремедеги аска чиркөөлөрү","Rock churches of Göreme"],
    ["16:00","Uchisar Castle","Крепость Учхисар","Учхисар чеби","Uçhisar Castle"]
  ],
  3: [
    ["08:30","Ortisei Seceda","Подъёмник в Ортизеи","Ортизейдеги асма жол","Cable car in Ortisei"],
    ["11:00","Seceda","Вид с хребта Сечеда","Сечедадан көрүнгөн тоолор","Views from Seceda ridge"],
    ["16:00","Piazza Sant Antonio Ortisei","Кофе в центре Ортизеи","Ортизейдин борборунда кофе","Coffee in Ortisei"]
  ],
  1: [
    ["08:00","Ulun Danu Beratan","Храм Улун-Дану","Улун-Дану храмы","Ulun Danu temple"],
    ["11:00","Candikuning Market","Фрукты на рынке Чандикунинг","Чандикунинг базарындагы жемиштер","Fruit at Candikuning market"],
    ["14:00","Bali Botanic Garden","Ботанический сад Бали","Балинин ботаникалык багы","Bali Botanic Garden"]
  ]
};

function Postcards({ places, small }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage;
  const column = lang === "ru" ? 2 : lang === "ky" ? 3 : 4;
  const label = {ru:"Один день", ky:"Бир күн", en:"One day"}[lang] || "One day";

  const [index, setIndex] = useState(0);
  const start = useRef(null);
  const decoded = useRef(null);
  const [previous, setPrevious] = useState(null);
  const cards = [2, 19, 12, 3, 1]
    .map((id) => places.find((p) => p.id === id))
    .filter(Boolean);
  if (!cards.length)
    return <Link to="/destinations">{t("nav.destinations")}</Link>;
  const place = cards[index % cards.length];
  const current = cards.indexOf(place);
  const price = getPriceEstimate(place.id)?.economy;
  const photo = (small || place.id === 1 ? "/place" : "/post") + place.id + ".webp";
  function selectCard(next) {
    if (next === current) return;
    setPrevious(decoded.current);
    setIndex(next);
  }
  const step = (delta) => selectCard((current + delta + cards.length) % cards.length);
  return (
    <article
      className="front-cover"
      data-place={place.id}
      tabIndex={0}
      aria-label={t("nav.destinations")}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          event.preventDefault();
          step(event.key === "ArrowRight" ? 1 : -1);
        }
      }}
      onTouchCancel={() => {
        start.current = null;
      }}
      onTouchStart={(e) => {
        start.current = e.touches.length === 1 ? e.touches[0] : null;
      }}
      onTouchEnd={(e) => {
        if (!start.current) return;
        const dx = e.changedTouches[0].clientX - start.current.clientX;
        const dy = e.changedTouches[0].clientY - start.current.clientY;
        if (Math.abs(dx) > Math.max(40, Math.abs(dy))) step(dx < 0 ? 1 : -1);
        start.current = null;
      }}
    >
      <div className="front-photo" onPointerMove={(event) => {
        if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const frame = event.currentTarget;
        const box = frame.getBoundingClientRect();
        frame.style.setProperty("--pan", (0.5-(event.clientX-box.left)/box.width)*1.6 + "%");
      }} onPointerLeave={event => event.currentTarget.style.removeProperty("--pan")}>
        {previous && previous !== photo && <img className="last-shot" src={previous} alt="" />}
        <img
          key={photo}
          alt={place.name}
          className={previous ? "next-shot" : ""}
          onLoad={event => {
            decoded.current = photo;
            event.currentTarget.classList.add("ready");
          }}
          onError={event => {
            event.currentTarget.hidden = true;
            decoded.current = null;
            setPrevious(null);
          }}
          src={photo}
          fetchPriority="high"
        />
      </div>
      <div className="front-copy" aria-live="polite" aria-atomic="true">
        <span>{label} / {place.country === place.name ? t("area.Europe") : place.country}</span>
        <h1 key={place.id} style={{ "--letters": place.name.length }}>{place.name}</h1>
        <ol>
          {days[place.id].map(stop => (
            <li key={stop[0]}>
              <a href={"https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(stop[1])}
                 target="_blank" rel="noopener noreferrer">
                <time>{stop[0]}</time>
                {stop[column]}
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ol>
        <div className="front-links">
          <Link to={"/places/" + place.id}>
            {t("cover.open")} <ArrowUpRight size={21} />
          </Link>
          {price && <Link className="guide-rate" to={"/budget?place="+place.id} state={{fromCover:true}}
            aria-label={t("nav.budget")+" · "+place.name+" ≈ $"+price+" "+t("common.perDay")}>
            ≈ ${price} {t("common.perDay")}
          </Link>}
        </div>
      </div>
      <div className="front-controls">
        <button aria-label={t("escape.prev")} onClick={() => step(-1)}><ArrowLeft /></button>
        <span aria-hidden="true">0{current+1} / 0{cards.length}</span>
        <button aria-label={t("escape.next")} onClick={() => step(1)}><ArrowRight /></button>
      </div>
    </article>
  );
}

function Finder({ places }) {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [value, setValue] = useState("");
  const [dismissed, setDismissed] = useState(false);
  const finder = useRef(null);
  const q = dismissed ? "" : normalizeQuery(value);
  const matches = q ? places.filter((p) => matchesPlace(p, q)).slice(0, 3) : [];
  const hasMatches = matches.length > 0;
  useEffect(() => {
    if (!hasMatches) return;
    const form = finder.current;
    function reveal() {
      if (!phone.matches || !form.matches(":focus-within")) return;
      const bottom = form.querySelector(".suggestions").getBoundingClientRect().bottom;
      const viewport = window.visualViewport;
      const visible = viewport ? viewport.height + viewport.offsetTop : window.innerHeight;
      const tabs = document.querySelector(".phone-tabs")?.getBoundingClientRect();
      const limit = Math.min(visible, tabs?.height ? tabs.top : visible) - 12;
      if (bottom > limit) window.scrollBy({top: bottom - limit, behavior: "instant"});
    }
    const frame = requestAnimationFrame(reveal);
    window.visualViewport?.addEventListener("resize", reveal);
    return () => {
      cancelAnimationFrame(frame);
      window.visualViewport?.removeEventListener("resize", reveal);
    };
  }, [hasMatches, matches.length]);
  return (
    <form
      ref={finder}
      className="finder"
      role="search"
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setDismissed(true);
      }}
      onKeyDown={event => {
        if (event.key === "Escape") {
          event.currentTarget.querySelector("input").focus();
          setDismissed(true);
        }
        if (!matches.length || !["ArrowUp","ArrowDown"].includes(event.key)) return;
        event.preventDefault();
        const items = Array.from(event.currentTarget.querySelectorAll("input,a"));
        const next = items.indexOf(event.target) + (event.key === "ArrowDown" ? 1 : -1);
        items[(next + items.length) % items.length].focus();
      }}
      action="/destinations"
      onSubmit={(event) => {
        event.preventDefault();
        navigate("/destinations?" + new URLSearchParams({ q: value.trim() }));
      }}
    >
      <Search size={22} />
      <input
        type="search" maxLength={120}
        aria-label={t("hero.searchLabel")}
        value={value}
        onFocus={() => setDismissed(false)}
        onKeyDown={(event) => {
          if (event.key === "Escape" && matches.length) {
            event.preventDefault();
            setDismissed(true);
          }
        }}
        onChange={(e) => {
          setValue(e.target.value.slice(0, 120));
          setDismissed(false);
        }}
        placeholder={t("hero.searchPlaceholder")}
      />
      <button aria-label={t("common.search")}>
        <ArrowRight />
      </button>
      {matches.length > 0 && (
        <div className="suggestions">
          {matches.map((p) => (
            <Link key={p.id} to={"/places/" + p.id}>
              {[1, 2, 3, 12, 19].includes(p.id) && <img src={"/place"+p.id+".webp"} width="42" height="42" alt="" />}
              <span>{p.name} · {p.country}</span> <ArrowUpRight size={16} />
            </Link>
          ))}
        </div>
      )}
    </form>
  );
}

export default function Hero({ places }) {
  const small = useSyncExternalStore(subscribe, () => phone.matches);
  const { t } = useTranslation();
  const [world, setWorld] = useState(false);
  const showingGlobe = world && !small;
  const picks = [1, 12, 3]
    .map((id) => places.find((place) => place.id === id))
    .filter(Boolean);
  const title = useRef(null);
  function switchCover() {
    setWorld(!world);
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "instant" });
      title.current?.focus({ preventScroll: true });
    });
  }
  return (
    <>
      <section className={showingGlobe ? "orbit-home" : "cover-section"} ref={title} tabIndex={-1}>
        {showingGlobe ? (
          <>
            <Suspense fallback={<span className="place-spinner" />}>
              <Globe />
            </Suspense>
            <button className="world-toggle" onClick={switchCover}>
              <Images size={19} />
              {t("nav.destinations")}
            </button>
            <div className="orbit-copy">
              <h1>
                {t("orbit.first")}
                <br />
                {t("orbit.second")}
                <span>?</span>
              </h1>
              <Finder places={places} />
            </div>
          </>
        ) : (
          <Postcards places={places} small={small} />
        )}
      </section>
      <section
        className="discover"
        id="destinations"
        aria-labelledby="discover-title"
      >
        <div className="discover-top">
          <h2 id="discover-title">{t("nav.destinations")}</h2>
          {!showingGlobe && <Finder places={places} />}
        </div>
        <div className="photo-index">
          {picks.map((place, index) => (
            <PlaceCard editorial place={place} key={place.id} index={index} />
          ))}
        </div>
        <div className="discover-links">
          <Link to="/destinations">
            {t("common.viewAll")} <ArrowRight size={18} />
          </Link>
          {!small && !showingGlobe && (
            <button onClick={switchCover}>
              <Globe2 size={18} />
              {t("orbit.world")}
            </button>
          )}
        </div>
      </section>
    </>
  );
}
