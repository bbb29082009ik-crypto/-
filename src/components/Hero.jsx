import { lazy, Suspense, useState, useSyncExternalStore, useRef } from "react";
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
import PlaceCard from "./PlaceCard";

import { matchesPlace, normalizeQuery } from "../lib/placeLocalization";
const Globe = lazy(() => import("./Globe"));

const phone = window.matchMedia("(max-width:740px)");
function subscribe(callback) {
  phone.addEventListener("change", callback);
  return () => phone.removeEventListener("change", callback);
}

function Postcards({ places, small }) {
  const { t } = useTranslation();

  const [index, setIndex] = useState(0);
  const start = useRef(null);
  const cards = (small ? [19, 1, 2, 3, 12] : [12, 2, 19, 3])
    .map((id) => places.find((p) => p.id === id))
    .filter(Boolean);
  if (!cards.length)
    return <Link to="/destinations">{t("nav.destinations")}</Link>;
  const place = cards[index % cards.length];
  const current = cards.indexOf(place);
  const step = (delta) =>
    setIndex((current + delta + cards.length) % cards.length);
  return (
    <article
      className="postcard"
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
      <div className="cover-frame">
        <img
          key={place.id}
          alt=""
          src={(small ? "/place" : "/post") + place.id + ".webp"}
          fetchPriority="high"
        />
      </div>
      <div className="caption" key={"copy" + place.id} aria-live="polite">
        <span>
          {place.country === place.name ? t("area.Europe") : place.country}
        </span>
        <h1 style={{ "--letters": place.name.length }}>{place.name}</h1>
        <p>{t("cover." + place.id)}</p>
        <Link to={"/places/" + place.id}>
          {t("cover.open")} <ArrowUpRight size={21} />
        </Link>
      </div>
      {!small ? (
        <div className="advance">
          <button aria-label={t("escape.prev")} onClick={() => step(-1)}>
            <ArrowLeft />
          </button>
          <span aria-hidden="true">
            0{current + 1} / 0{cards.length}
          </span>
          <button aria-label={t("escape.next")} onClick={() => step(1)}>
            <ArrowRight />
          </button>
        </div>
      ) : (
        <div className="pages">
          {cards.map((p, i) => (
            <button
              key={p.id}
              aria-label={p.name}
              aria-current={p === place}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      )}
    </article>
  );
}

function Finder({ places }) {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [value, setValue] = useState("");
  const [dismissed, setDismissed] = useState(false);
  const q = dismissed ? "" : normalizeQuery(value);
  const matches = q ? places.filter((p) => matchesPlace(p, q)).slice(0, 3) : [];
  return (
    <form
      className="finder"
      role="search"
      action="/destinations"
      onSubmit={(event) => {
        event.preventDefault();
        navigate("/destinations?q=" + encodeURIComponent(value.trim()));
      }}
    >
      <Search size={22} />
      <input
        type="search"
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
          setValue(e.target.value);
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
              {p.name} · {p.country} <ArrowUpRight size={16} />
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
  const picks = [1, 2, 3]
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
      <section className="orbit-home" ref={title} tabIndex={-1}>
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
        <div className="destination-grid">
          {picks.map((place, index) => (
            <PlaceCard place={place} key={place.id} index={index} />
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
