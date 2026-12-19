import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, ArrowUpRight, Pause, Play, MapPin } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { getPriceEstimate } from "../lib/pricing";
import { emphasis } from "../lib/text";

const featuredIds = [3, 1, 2, 4];

export default function Hero({ places }) {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const slides = featuredIds
    .map(id => places.find(place => place.id === id))
    .filter(place => place?.image?.trim());
  const count = slides.length;
  const active = index < count ? index : 0;
  const place = slides[active];
  const price = place && getPriceEstimate(place.id);

  useEffect(() => {
    if (count < 2 || reduced || paused || hovered) return;
    const timer = setInterval(() => setIndex(i => (i + 1) % count), 8500);
    return () => clearInterval(timer);
  }, [count, reduced, paused, hovered]);

  return (
    <section className="hero" id="home">
      {slides.map((slide, i) => (
        <img key={slide.id} className="hero-photo" alt=""
          src={slide.image.trim()} data-active={i === active}
          fetchPriority={i === 0 ? "high" : "low"}
          onError={event => { event.currentTarget.hidden = true; }} />
      ))}
      <div className="hero-overlay" />
      <motion.div className="hero-content"
        initial={reduced ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
        <span className="hero-label">{t("hero.label")}</span>
        <h1>{emphasis(t("hero.title"))}</h1>
        <p>{t("hero.subtitle")}</p>
        <Link to="/destinations" className="hero-button">
          {t("hero.cta")} <ArrowRight size={18} />
        </Link>
      </motion.div>
      {place && (
        <div className="hero-feature" onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocus={event => {
            if (event.target.matches(":focus-visible")) setPaused(true);
          }}>
          <Link className="hero-place" to={`/places/${place.id}`}>
            <span>
              <small><MapPin size={14} /> {place.country}</small>
              <strong>{place.name}</strong>
              {price && <small>≈ ${price.economy} {t("common.perDay")}</small>}
            </span>
            <ArrowUpRight />
          </Link>
          {count > 1 && (
            <div className="hero-switch">
              {slides.map((slide, i) => (
                <button key={slide.id} type="button" aria-label={slide.name}
                  aria-pressed={active === i}
                  onClick={() => { setIndex(i); setPaused(true); }} />
              ))}
              {!reduced && (
                <button type="button" aria-label={t(paused ? "hero.play" : "hero.pause")}
                  onClick={() => setPaused(value => !value)}>
                  {paused ? <Play size={15} /> : <Pause size={15} />}
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
