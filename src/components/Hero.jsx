import { useState, useSyncExternalStore, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Globe2,
  Images,
  ArrowRight,
  Search,
  Heart,
  ArrowUpRight,
} from "lucide-react";
import { useFavorites } from "../context/FavoritesContext";
import { getPriceEstimate } from "../lib/pricing";
import { placeMeta } from "../data/placeMeta";
import Globe from "./Globe";

const phone = window.matchMedia("(max-width:740px)");
function subscribe(callback) {
  phone.addEventListener("change", callback);
  return () => phone.removeEventListener("change", callback);
}

function Postcards({ places, small }) {
  const { t } = useTranslation();
  const { toggleFavorite, isFavorite } = useFavorites();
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
  const next = cards[(current + 1) % cards.length];
  const [lat, lon] = placeMeta[place.id].coords;
  const price = getPriceEstimate(place.id);
  const liked = isFavorite(place.id);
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
      onTouchStart={(e) => {
        start.current = e.touches[0];
      }}
      onTouchEnd={(e) => {
        if (!start.current) return;
        const dx = e.changedTouches[0].clientX - start.current.clientX;
        const dy = e.changedTouches[0].clientY - start.current.clientY;
        if (Math.abs(dx) > Math.max(40, Math.abs(dy))) step(dx < 0 ? 1 : -1);
        start.current = null;
      }}
    >
      <img
        key={place.id}
        alt=""
        src={(small ? "/place" : "/post") + place.id + ".webp"}
        fetchPriority="high"
      />
      <div className="exposure" key={"fx" + place.id} aria-hidden="true">
        {Array.from({ length: 18 }, (_, i) => (
          <i key={i} style={{ animationDelay: ((i * 13) % 19) * 12 + "ms" }} />
        ))}
      </div>
      <button
        className="save-view"
        aria-pressed={liked}
        aria-label={t(liked ? "fav.remove" : "common.favorite")}
        onClick={() => toggleFavorite(place.id)}
      >
        <Heart size={22} fill={liked ? "currentColor" : "none"} />
      </button>
      <div className="caption" key={"copy" + place.id} aria-live="polite">
        <span>
          {place.country === place.name ? t("area.Europe") : place.country}
          {!small && (
            <small>
              {Math.abs(lat).toFixed(2)}° {lat > 0 ? "N" : "S"} ·{" "}
              {Math.abs(lon).toFixed(2)}° {lon > 0 ? "E" : "W"}
            </small>
          )}
        </span>
        <h1 style={{ "--letters": place.name.length }}>{place.name}</h1>
        {!small && <div className="field-note">{t("escape." + place.id)}</div>}
        {small && <div className="hand-note">{t("escape." + place.id)}</div>}
        {price && (
          <p>
            ≈ ${price.economy} {t("common.perDay")}
          </p>
        )}
        <Link to={"/places/" + place.id}>
          {t("common.explore")} <ArrowUpRight size={21} />
        </Link>
      </div>
      {!small ? (
        <div className="advance">
          <button
            className="next-shot"
            onClick={() => step(1)}
            aria-label={next.name}
          >
            <img src={"/place" + next.id + ".webp"} alt="" />
            <b>{next.name}</b>
            <ArrowUpRight size={17} />
          </button>
          <button aria-label={t("escape.prev")} onClick={() => step(-1)}>
            <ArrowLeft />
          </button>
          <span>
            0{current + 1} <i /> 0{cards.length}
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

export default function Hero({ places }) {
  const navigate = useNavigate();
  const small = useSyncExternalStore(subscribe, () => phone.matches);
  const { t } = useTranslation();
  const [world, setWorld] = useState(false);
  const [value, setValue] = useState("");
  const q = value.trim().toLowerCase();
  const matches = q
    ? places
        .filter((p) => (p.name + " " + p.country).toLowerCase().includes(q))
        .slice(0, 3)
    : [];
  if (small) return <Postcards key="mobile" small places={places} />;
  return (
    <>
      {world ? <Globe /> : <Postcards key="desktop" places={places} />}
      <button
        className="world-toggle"
        aria-pressed={world}
        onClick={() => setWorld(!world)}
      >
        {world ? <Images size={19} /> : <Globe2 size={19} />}{" "}
        {t(world ? "nav.destinations" : "orbit.world")}
      </button>
      <div className={world ? "orbit-copy" : "quick-find"}>
        {world && (
          <h1>
            {t("orbit.first")}
            <br />
            {t("orbit.second")}
            <span>?</span>
          </h1>
        )}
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
            onChange={(e) => setValue(e.target.value)}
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
      </div>
    </>
  );
}
