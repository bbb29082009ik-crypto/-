import { motion, useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";
import { ArrowRight, Heart, MapPin, MountainSnow } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useFavorites } from "../context/FavoritesContext";
import { getPriceEstimate } from "../lib/pricing";
import { useToast } from "../context/ToastContext";

function PlaceCard({ place, index }) {
  const { t } = useTranslation();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { showToast } = useToast();
  const reduceMotion = useReducedMotion();
  const price = getPriceEstimate(place.id);
  const favorite = isFavorite(place.id);

  const handleFavorite = (event) => {
    event.preventDefault();
    event.stopPropagation();
    const added = toggleFavorite(place.id);
    showToast(
      added ? t("fav.added") : t("fav.removed"),
      added ? "success" : "info",
    );
  };

  return (
    <motion.article
      className="destination-card"
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.32, delay: Math.min(index, 3) * 0.055 }}
    >
      <Link
        to={`/places/${place.id}`}
        className="destination-card-link"
        aria-label={`${t("common.explore")} ${place.name}`}
      >
        <div className="destination-image">
          <MountainSnow aria-hidden="true" className="photo-icon" size={32} />
          <img
            key={place.image}
            src={
              [1, 2, 3, 12, 19].includes(place.id)
                ? "/place" + place.id + ".webp"
                : place.image?.trim()
            }
            alt={place.name}
            loading={index < 2 ? "eager" : "lazy"}
            decoding="async"
            onLoad={(e) => e.currentTarget.classList.add("photo-ready")}
            onError={(event) => {
              event.currentTarget.hidden = true;
            }}
          />
          <span className="place-category">
            {t(`place.category${place.category}`, place.category)}
          </span>
        </div>

        <div className="destination-info">
          <div>
            <h3>{place.name}</h3>
            {price && (
              <b className="daily">
                ≈ ${price.economy} {t("common.perDay")}
              </b>
            )}
            <span>
              <MapPin size={14} />
              {place.country}
            </span>
          </div>

          <span className="card-arrow" aria-hidden="true">
            <ArrowRight size={20} />
          </span>
        </div>
      </Link>
      <button
        type="button"
        className={`favorite-button ${favorite ? "is-active" : ""}`}
        onClick={handleFavorite}
        aria-label={favorite ? t("fav.remove") : t("common.favorite")}
        aria-pressed={favorite}
      >
        <Heart size={18} fill={favorite ? "currentColor" : "none"} />
      </button>
    </motion.article>
  );
}

export default PlaceCard;
