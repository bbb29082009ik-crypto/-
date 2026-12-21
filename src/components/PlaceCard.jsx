import { Link, useLocation } from "react-router-dom";
import { Heart, MapPin, MountainSnow } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useFavorites } from "../context/FavoritesContext";
import { getPriceEstimate } from "../lib/pricing";
import { useToast } from "../context/ToastContext";

function PlaceCard({ place, index, editorial = false }) {
  const { t } = useTranslation();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { showToast } = useToast();
  const location = useLocation();
  const price = getPriceEstimate(place.id);
  const favorite = isFavorite(place.id);

  const handleFavorite = (event) => {
    event.preventDefault();
    event.stopPropagation();
    const added = toggleFavorite(place.id);
    if (added === null) return showToast(t("trip.warning"), "info");
    showToast(
      added ? t("fav.added") : t("fav.removed"),
      added ? "success" : "info",
    );
  };

  return (
    <article
      className={editorial ? "index-entry" : "destination-card"}
      style={{ "--delay": Math.min(index, 3) * 45 + "ms" }}
    >
      <Link
        to={`/places/${place.id}`}
        className={editorial ? "index-link" : "destination-card-link"}
        state={{ catalog: location.pathname === "/destinations" }}
        aria-label={`${t("common.explore")} ${place.name}`}
      >
        <div className={editorial ? "index-photo" : "destination-image"}>
          <MountainSnow aria-hidden="true" className="photo-icon" size={32} />
          <img
            key={place.image}
            src={
              editorial && index === 0 && place.id !== 1 ? "/post" + place.id + ".webp" :
              [1, 2, 3, 12, 19].includes(place.id)
                ? "/place" + place.id + ".webp"
                : place.image?.trim()
            }
            alt={place.name}
            loading={editorial || index < 2 ? "eager" : "lazy"}
            decoding="async"
            onLoad={(e) => e.currentTarget.classList.add("photo-ready")}
            onError={(event) => {
              event.currentTarget.hidden = true;
            }}
          />
        </div>

        <div className={editorial ? "index-info" : "destination-info"}>
          <div>
            <h3>{place.name}</h3>
            {editorial && <p>{t("cover." + place.id)}</p>}
            {price && (
              <b className="daily">
                ≈ ${price.economy} {t("common.perDay")}
              </b>
            )}
            <span>
              {!editorial && <MapPin size={14} />}
              {place.country}
            </span>
          </div>
        </div>
      </Link>
      <button
        type="button"
        className={`favorite-button ${favorite ? "is-active" : ""}`}
        onClick={handleFavorite}
        aria-label={
          (favorite ? t("fav.remove") : t("common.favorite")) +
          " · " +
          place.name
        }
        aria-pressed={favorite}
      >
        <Heart size={18} fill={favorite ? "currentColor" : "none"} />
      </button>
    </article>
  );
}

export default PlaceCard;
