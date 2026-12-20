import RouteBuilder from "../travel/RouteBuilder";
import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Compass,
  Heart,
  MapPin,
  Sparkles,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { usePlaces } from "../lib/usePlaces";
import { placeMeta } from "../data/placeMeta";
import Weather from "../travel/Weather";
import { useFavorites } from "../context/FavoritesContext";
import { useToast } from "../context/ToastContext";
import { getLocalizedPlace } from "../lib/placeLocalization";
import { getPriceEstimate } from "../lib/pricing";
import { emphasis } from "../lib/text";

function PlaceDetails() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const reduceMotion = useReducedMotion();
  const { isFavorite, toggleFavorite } = useFavorites();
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

  const handleFavorite = () => {
    if (!place) return;
    const added = toggleFavorite(place.id);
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
            initial={{ opacity: 0, y: 24 }}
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
  const image = [12, 19, 2, 3].includes(place.id)
    ? "/post" + id + ".webp"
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
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        {image && (
          <motion.img
            className="place-hero-image"
            src={image}
            onError={(e) => {
              e.currentTarget.hidden = true;
            }}
            alt={placeData.name}
            initial={{ scale: 1.08 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          />
        )}

        <div className="place-hero-overlay" />

        <Link to="/destinations" className="place-back">
          <ArrowLeft size={18} />
          {t("place.back")}
        </Link>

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
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
        >
          <span className="place-hero-category">
            <Sparkles size={14} />
            {t(`place.category${placeData.category}`, placeData.category)}
          </span>

          <h1>{placeData.name}</h1>

          <span className="place-hero-country">
            <MapPin size={16} />
            {placeData.country}
          </span>
        </motion.div>
      </motion.section>

      <div className="guide-tools">
        {placeMeta[id] && <Weather key={id} coords={placeMeta[id].coords} />}
        <div className="tool-links">
          {placeMeta[id] && (
            <Link to={"/countries/" + placeMeta[id].code}>
              {placeData.country}
            </Link>
          )}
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
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="eyebrow">{t("place.about")}</span>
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
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <span className="eyebrow">{t("place.attractions")}</span>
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
          transition={{ duration: 0.65, ease: "easeOut" }}
        >
          <div className="place-section-head">
            <span className="eyebrow">{t("place.goodToKnow")}</span>
            <h2>{emphasis(t("place.planJourney"))}</h2>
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
          transition={{ duration: 0.65, ease: "easeOut" }}
        >
          <div className="place-section-head">
            <span className="eyebrow">{t("place.tips")}</span>
            <h2>{emphasis(t("place.tipsTitle", { name: placeData.name }))}</h2>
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
          transition={{ duration: 0.65, ease: "easeOut" }}
        >
          <div className="place-section-head">
            <span className="eyebrow">{t("place.prices")}</span>
            <h2>{emphasis(t("place.pricesTitle"))}</h2>
            <p>{t("place.pricesSub")}</p>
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
            {t("common.estimatedNote")} {t("common.source")}:{" "}
            {priceEstimate.source}. {t("common.updated")}:{" "}
            {priceEstimate.updated}.
          </p>
        </motion.section>
      )}
    </main>
  );
}

export default PlaceDetails;
