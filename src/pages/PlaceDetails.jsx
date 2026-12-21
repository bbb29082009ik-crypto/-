import RouteBuilder from "../travel/RouteBuilder";
import { useMemo } from "react";
import { Link, useParams, useLocation, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Compass,
  Heart,
  MapPin,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { usePlaces } from "../lib/usePlaces";
import { placeMeta } from "../data/placeMeta";
import Weather from "../travel/Weather";
import { useFavorites } from "../context/FavoritesContext";
import { useToast } from "../context/ToastContext";
import { getLocalizedPlace } from "../data/placeTranslations";
import { getPriceEstimate } from "../lib/pricing";
import { emphasis } from "../lib/text";

function PlaceDetails() {
  const { id } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const reduceMotion = useReducedMotion();
  const { isFavorite, toggleFavorite, user } = useFavorites();
  const { showToast } = useToast();

  const { places } = usePlaces();
  const place = places.find((item) => String(item.id) === id);

  const localizedPlace = useMemo(
    () => getLocalizedPlace(place, i18n.language),
    [place, i18n.language],
  );

  const priceEstimate = useMemo(
    () => (place ? getPriceEstimate(place.id) : null),
    [place],
  );

  const favorite = place ? isFavorite(place.id) : false;

  const handleFavorite = async () => {
    if (!place) return;
    const added = await toggleFavorite(place.id);
    if (added === null) return showToast(t(user === null ? "trip.warning" : "account.syncError"), "info");
    showToast(
      added ? t("fav.added") : t("fav.removed"),
      added ? "success" : "info",
    );
  };

  if (!localizedPlace) {
    return (
      <main className="place-page">
        <section className="place-state">
          <motion.div
            className="place-state-card"
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Compass size={34} />
            <h1>{t("place.notFound")}</h1>
            <p>{t("place.notFoundText")}</p>
            <div className="place-state-actions">
              <Link to="/destinations" className="place-button">
                <ArrowLeft size={18} />
                {t("place.back")}
              </Link>
            </div>
          </motion.div>
        </section>
      </main>
    );
  }

  const placeData = localizedPlace;
  const hasLargePhoto = [12, 19, 2, 3].includes(place.id);
  const image = hasLargePhoto || place.id === 1
    ? `/place${place.id}.webp`
    : placeData.image?.trim();
  const description = placeData.description?.trim();
  const attractions = Array.isArray(placeData.attractions)
    ? placeData.attractions.filter(Boolean)
    : [];
  const bestTime = placeData.best_time?.trim();
  const recommendedDuration = placeData.recommended_duration?.trim();
  const cuisine = placeData.cuisine?.trim();
  const tips = Array.isArray(placeData.tips)
    ? placeData.tips.filter(Boolean)
    : [];

  return (
    <main className="place-page">
      <motion.section
        className="place-hero"
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        {image && (
          <motion.img
            className="place-hero-image"
            src={image}
            srcSet={hasLargePhoto ? `${image} 800w, /post${place.id}.webp 1800w` : undefined}
            sizes={hasLargePhoto ? "100vw" : undefined}
            fetchPriority="high"
            onError={(e) => {
              e.currentTarget.hidden = true;
            }}
            alt={placeData.name}
            initial={reduceMotion ? false : { scale: 1.08 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
          />
        )}

        <div className="place-hero-overlay" />

        {state?.catalog ? (
          <button
            type="button"
            className="place-back"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={18} /> {t("nav.destinations")}
          </button>
        ) : (
          <Link to="/destinations" className="place-back">
            <ArrowLeft size={18} /> {t("place.back")}
          </Link>
        )}

        <button
          type="button"
          className={`favorite-button favorite-button-floating ${favorite ? "is-active" : ""}`}
          onClick={handleFavorite}
          aria-label={favorite ? t("fav.remove") : t("common.favorite")}
          aria-pressed={favorite}
        >
          <Heart size={20} fill={favorite ? "currentColor" : "none"} />
        </button>

        <motion.div
          className="place-hero-content"
          initial={reduceMotion ? false : { opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
        >
          <h1 data-guide={placeData.name}>{placeData.name}</h1>

          <span className="place-hero-country">
            <MapPin size={16} />
            {placeMeta[id] ? (
              <Link to={"/countries/" + placeMeta[id].code}>
                {placeData.country} ↗
              </Link>
            ) : (
              placeData.country
            )}
          </span>
        </motion.div>
      </motion.section>

      <div className="guide-tools">
        {placeMeta[id] && <Weather key={id} coords={placeMeta[id].coords} />}
        <div className="tool-links">
          <Link to={"/map?place=" + id}>{t("nav.map")}</Link>
          <Link to={"/budget?place=" + id}>{t("nav.budget")}</Link>
          {attractions.length ? (
            <a href="#itinerary">{t("common.addToPlan")} ↓</a>
          ) : (
            <Link to={"/planner?place=" + id}>{t("common.addToPlan")}</Link>
          )}
        </div>
      </div>

      <section className="place-body section">
        <motion.div
          className="place-description-block"
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.3 }}
        >
          <h2>{emphasis(t("place.whyVisit", { name: placeData.name }))}</h2>

          {description ? (
            <p className="place-description">{description}</p>
          ) : (
            <p className="place-description place-description-muted">
              {t("place.noDescription")}
            </p>
          )}
        </motion.div>

        <motion.div
          className="place-attractions-block"
          id="itinerary"
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <h2>{emphasis(t("place.attractionsTitle"))}</h2>

          {attractions.length > 0 ? (
            <RouteBuilder key={id} place={placeData} stops={attractions} />
          ) : (
            <p className="place-description place-description-muted">
              {t("place.noAttractions")}
            </p>
          )}
        </motion.div>
      </section>

      {(bestTime || recommendedDuration || cuisine) && (
        <motion.section
          className="place-essentials section"
          initial={reduceMotion ? false : { opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        >
          <div className="place-section-head">
            <h2>{t("place.goodToKnow")}</h2>
          </div>

          <div className="place-essentials-grid">
            {bestTime && (
              <motion.article
                className="place-essentials-card"
                initial={reduceMotion ? false : { opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: 0.05, ease: "easeOut" }}
              >
                <span className="place-essentials-icon" aria-hidden="true">
                  <CalendarDays size={22} />
                </span>
                <h3>{t("place.bestTime")}</h3>
                <p>{bestTime}</p>
              </motion.article>
            )}

            {recommendedDuration && (
              <motion.article
                className="place-essentials-card"
                initial={reduceMotion ? false : { opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: 0.15, ease: "easeOut" }}
              >
                <span className="place-essentials-icon" aria-hidden="true">
                  <Clock size={22} />
                </span>
                <h3>{t("place.howLong")}</h3>
                <p>{recommendedDuration}</p>
              </motion.article>
            )}

            {cuisine && (
              <motion.article
                className="place-essentials-card"
                initial={reduceMotion ? false : { opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: 0.25, ease: "easeOut" }}
              >
                <span className="place-essentials-icon" aria-hidden="true">
                  <UtensilsCrossed size={22} />
                </span>
                <h3>{t("place.cuisine")}</h3>
                <p>{cuisine}</p>
              </motion.article>
            )}
          </div>
        </motion.section>
      )}

      {tips.length > 0 && (
        <motion.section
          className="place-tips section"
          initial={reduceMotion ? false : { opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        >
          <div className="place-section-head">
            <h2>{t("place.tips")}</h2>
          </div>

          <ul className="place-tips-grid">
            {tips.map((tip, index) => (
              <motion.li
                key={tip}
                className="place-tip"
                initial={reduceMotion ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.08,
                  ease: "easeOut",
                }}
              >
                <span className="place-tip-number" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="place-tip-text">{tip}</span>
              </motion.li>
            ))}
          </ul>
        </motion.section>
      )}

      {priceEstimate && (
        <motion.section
          className="place-prices section"
          initial={reduceMotion ? false : { opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        >
          <div className="place-section-head">
            <h2>{t("place.prices")}</h2>
          </div>

          <div className="price-grid">
            {[
              {
                key: "economy",
                label: t("place.economy"),
                text: t("place.economyText"),
              },
              {
                key: "comfort",
                label: t("place.comfort"),
                text: t("place.comfortText"),
              },
              {
                key: "luxury",
                label: t("place.luxury"),
                text: t("place.luxuryText"),
              },
            ].map((tier) => (
              <article key={tier.key} className="price-card">
                <div className="price-card-head">
                  <Wallet size={20} />
                  <h3>{tier.label}</h3>
                </div>
                <p className="price-amount">
                  ${priceEstimate[tier.key]}
                  <span>{t("common.perDay")}</span>
                </p>
                <p className="price-week">
                  {t("place.week")}: ${priceEstimate[tier.key] * 7}
                </p>
                <p className="price-text">{tier.text}</p>
              </article>
            ))}
          </div>

          <p className="price-note">
            {t("price.note")}{" "}
            <Link to={"/budget?place=" + id}>{t("budget.title")} ↗</Link>
          </p>
        </motion.section>
      )}
    </main>
  );
}

export default PlaceDetails;
