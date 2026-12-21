import Journal from "../travel/Journal";
import { useMemo } from "react";
import { motion } from "motion/react";
import { Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import PlaceCard from "../components/PlaceCard";
import { useFavorites } from "../context/FavoritesContext";
import { usePlaces } from "../lib/usePlaces";
import { getLocalizedPlace } from "../lib/placeLocalization";
import { emphasis } from "../lib/text";

function Favorites() {
  const { t, i18n } = useTranslation();
  const { ids, status } = useFavorites();
  const { places } = usePlaces();

  const favoritePlaces = useMemo(() => {
    const localized = places.map((place) =>
      getLocalizedPlace(place, i18n.language),
    );
    return localized.filter((place) => ids.includes(place.id));
  }, [places, ids, i18n.language]);

  return (
    <main className="favorites-page">
      <section className="section">
        <Link className="account-entry" to="/account">{t("nav.account")} ↗</Link>
        {status !== "ready" && <p role="status">{t(status === "error" ? "account.syncError" : "common.loading")}</p>}
        <Journal places={places} />
        <div className="section-heading">
          <div>
            <h2>{emphasis(t("fav.title"))}</h2>
          </div>
        </div>

        {status === "ready" && favoritePlaces.length === 0 && (
          <div className="place-state-card">
            <Heart size={34} />
            <h1>{t("fav.emptyTitle")}</h1>
            <p>{t("fav.emptyText")}</p>
            <Link to="/destinations" className="place-button">
              {t("fav.explore")}
            </Link>
          </div>
        )}

        {favoritePlaces.length > 0 && (
          <motion.div
            className="destination-grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
          >
            {favoritePlaces.map((place, index) => (
              <PlaceCard key={place.id} place={place} index={index} />
            ))}
          </motion.div>
        )}
      </section>
    </main>
  );
}

export default Favorites;
