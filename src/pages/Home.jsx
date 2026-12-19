import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, ChevronDown, Search, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";
import PlaceCard from "../components/PlaceCard";
import { usePlaces } from "../lib/usePlaces";
import { getLocalizedPlace } from "../lib/placeLocalization";
import { emphasis } from "../lib/text";

const INITIAL_VISIBLE = 8;
const LOAD_STEP = 8;

const CATEGORIES = ["All", "Beach", "Nature", "Culture", "City"];

function Home() {
  const { t, i18n } = useTranslation();
  const { places, loading, error, reload } = usePlaces();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);

  const localizedPlaces = useMemo(
    () => places.map((place) => getLocalizedPlace(place, i18n.language)),
    [places, i18n.language]
  );

  const handleSearchChange = (value) => {
    setSearch(value);
    setVisibleCount(INITIAL_VISIBLE);
  };

  const handleCategoryChange = (value) => {
    setCategory(value);
    setVisibleCount(INITIAL_VISIBLE);
  };

  const filteredDestinations = localizedPlaces.filter((place) => {
    const query = search.toLowerCase();
    const matchesSearch =
      !query ||
      place.name.toLowerCase().includes(query) ||
      place.country.toLowerCase().includes(query);

    const matchesCategory = category === "All" || place.category === category;
    return matchesSearch && matchesCategory;
  });

  const visibleDestinations = filteredDestinations.slice(0, visibleCount);
  const hasMore = filteredDestinations.length > visibleCount;

  return (
    <main>
      <section className="hero" id="home">
        <div className="hero-overlay" />

        <motion.div
          className="hero-content"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <span className="hero-label">
            <Sparkles size={16} />
            {t("hero.label")}
          </span>

          <h1>{emphasis(t("hero.title"))}</h1>

          <p>{t("hero.subtitle")}</p>

          <a href="#destinations" className="hero-button">
            {t("hero.cta")}
            <ArrowRight size={19} />
          </a>
        </motion.div>

        <div className="hero-bottom">
          <span>{t("hero.scroll")}</span>
          <span>01 / {t("nav.destinations")}</span>
        </div>
      </section>

      <section className="destinations section" id="destinations">
        <div className="section-heading">
          <div>
            <span className="eyebrow">{t("home.destEyebrow")}</span>
            <h2>{emphasis(t("home.destTitle"))}</h2>
          </div>

          <p>{t("home.destSubtitle")}</p>
        </div>

        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder={t("hero.searchPlaceholder")}
            aria-label={t("hero.searchLabel")}
            value={search}
            onChange={(event) => handleSearchChange(event.target.value)}
          />
        </div>

        <div className="filters">
          {CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              className={category === item ? "filter active" : "filter"}
              onClick={() => handleCategoryChange(item)}
            >
              {item === "All" ? t("dest.allCategories") : t(`place.category${item}`)}
            </button>
          ))}
        </div>

        {loading && (
          <p className="place-loading">
            <span className="place-spinner" aria-hidden="true" />
            {t("common.loading")}
          </p>
        )}

        {error && (
          <div className="place-state-card">
            <p>{t("place.loadError")}</p>
            <button type="button" className="place-button" onClick={reload}>
              {t("common.retry")}
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
            <div className="destination-grid">
              {visibleDestinations.map((place, index) => (
                <PlaceCard key={place.id} place={place} index={index} />
              ))}
            </div>

            {filteredDestinations.length === 0 && (
              <p className="empty-message">{t("dest.noResults")}</p>
            )}

            {hasMore && (
              <motion.div
                className="load-more-wrap"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                <motion.button
                  type="button"
                  className="load-more-button"
                  onClick={() => setVisibleCount((count) => count + LOAD_STEP)}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.97 }}
                >
                  {t("common.loadMore")}
                  <ChevronDown size={17} />
                </motion.button>
              </motion.div>
            )}
          </>
        )}
      </section>

      <section className="about-section" id="about">
        <span className="eyebrow">{t("home.ctaEyebrow")}</span>
        <h2>{emphasis(t("home.ctaTitle"))}</h2>
        <p>{t("home.ctaText")}</p>
      </section>
    </main>
  );
}

export default Home;