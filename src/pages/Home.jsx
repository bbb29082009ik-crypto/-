import { lazy, Suspense, useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { useTranslation } from "react-i18next";
import Hero from "../components/Hero";
import { useSearchParams } from "react-router-dom";
import { placeMeta } from "../data/placeMeta";
import PlaceCard from "../components/PlaceCard";
import { usePlaces } from "../lib/usePlaces";
import {
  getLocalizedPlace,
  matchesPlace,
  normalizeQuery,
} from "../lib/placeLocalization";
import { emphasis } from "../lib/text";

const AtlasMatches = lazy(() => import("../components/AtlasMatches"));
const CATEGORIES = ["All", "Beach", "Nature", "Culture", "City"];

function Home({ catalog = false }) {
  const { t, i18n } = useTranslation();
  const { places } = usePlaces();
  const [expanded, setExpanded] = useState(false);
  const [params, setParams] = useSearchParams();
  const search = (params.get("q") || "").slice(0, 120);
  const category = params.get("category") || "All";
  const sort = params.get("sort") || "sortRecommended";
  const limit = params.get("limit") || "";
  const region = params.get("region") || "";
  const duration = params.get("duration") || "";
  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value && value !== "All" && value !== "sortRecommended")
      next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true, preventScrollReset: true });
  };
  const reset = () => setParams({}, { replace: true });
  const localizedPlaces = useMemo(
    () => places.map((place) => getLocalizedPlace(place, i18n.language)),
    [places, i18n.language],
  );

  if (!catalog)
    return (
      <main className="landing" id="top">
        <Hero places={localizedPlaces} />
      </main>
    );

  const query = normalizeQuery(search);
  const cost = (p) => placeMeta[p.id]?.prices.economy;
  const filteredDestinations = localizedPlaces.filter((place, index) => {
    const original = places[index];
    const meta = placeMeta[place.id];

    const days =
      original.recommended_duration?.match(/\d+/g)?.slice(0, 2).map(Number) ||
      [];
    const matchesDuration =
      !duration ||
      (duration === "Short"
        ? days[0] <= 4
        : duration === "Medium"
          ? days[0] <= 8 && days.at(-1) >= 5
          : days.at(-1) >= 9);
    return (
      (!query || matchesPlace(original, query)) &&
      (category === "All" || place.category === category) &&
      (!region || meta?.continent === region) &&
      (!limit || cost(place) <= Number(limit)) &&
      matchesDuration
    );
  });

  if (sort === "sortCostAsc")
    filteredDestinations.sort((a, b) => cost(a) - cost(b));
  if (sort === "sortCostDesc")
    filteredDestinations.sort((a, b) => cost(b) - cost(a));
  if (sort === "sortNameAsc")
    filteredDestinations.sort((a, b) =>
      a.name.localeCompare(b.name, i18n.language),
    );

  const filterCount = [
    category !== "All",
    region,
    limit,
    duration,
    sort !== "sortRecommended",
  ].filter(Boolean).length;
  return (
    <main>
      <section className="section catalog" id="destinations">
        <div className="section-heading">
          <h1>{emphasis(t("dest.title"))}</h1>
        </div>

        <div className="search-box">
          <Search size={20} />
          <input maxLength={120}
            type="search"
            placeholder={t("hero.searchPlaceholder")}
            aria-label={t("hero.searchLabel")}
            value={search}
            onChange={(event) => update("q", event.target.value.slice(0, 120))}
          />
        </div>

        <div className="phone-filter-bar">
          <span aria-live="polite">
            {t("dest.results", { count: filteredDestinations.length })}
          </span>
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls="catalog-options"
            onClick={() => setExpanded((value) => !value)}
          >
            <SlidersHorizontal size={17} /> {t("dest.filterPanel")}{" "}
            {filterCount || ""}
          </button>
        </div>
        <div
          id="catalog-options"
          className={"catalog-tools" + (expanded ? " expanded" : "")}
        >
          <div className="filters">
            {CATEGORIES.map((item) => (
              <button
                key={item}
                type="button"
                className={category === item ? "filter active" : "filter"}
                aria-pressed={category === item}
                onClick={() => update("category", item)}
              >
                {item === "All"
                  ? t("dest.allCategories")
                  : t(`place.category${item}`)}
              </button>
            ))}
          </div>

          <select
            aria-label={t("dest.allContinents")}
            value={region}
            onChange={(e) => update("region", e.target.value)}
          >
            <option value="">{t("dest.allContinents")}</option>
            {["Asia", "Europe", "North America"].map((r) => (
              <option key={r} value={r}>
                {t("area." + r)}
              </option>
            ))}
          </select>
          <select
            aria-label={t("dest.anyBudget")}
            value={limit}
            onChange={(e) => update("limit", e.target.value)}
          >
            <option value="">{t("dest.anyBudget")}</option>
            {[50, 80, 120, 160].map((n) => (
              <option value={n} key={n}>
                {t("dest.budgetUnder", { value: "$" + n })}
              </option>
            ))}
          </select>
          <select
            aria-label={t("dest.anyDuration")}
            value={duration}
            onChange={(e) => update("duration", e.target.value)}
          >
            <option value="">{t("dest.anyDuration")}</option>
            {["Short", "Medium", "Long"].map((d) => (
              <option value={d} key={d}>
                {t("dest.duration" + d)}
              </option>
            ))}
          </select>
          <select
            aria-label={t("dest.sortBy")}
            value={sort}
            onChange={(e) => update("sort", e.target.value)}
          >
            {[
              "sortRecommended",
              "sortNameAsc",
              "sortCostAsc",
              "sortCostDesc",
            ].map((k) => (
              <option value={k} key={k}>
                {t("dest." + k)}
              </option>
            ))}
          </select>
          <button className="filter" onClick={reset}>
            {t("dest.reset")}
          </button>
        </div>
        {query.length >= 2 && (
          <Suspense fallback={null}>
            <AtlasMatches query={query} />
          </Suspense>
        )}
        <div className="destination-grid">
          {filteredDestinations.map((place, index) => (
            <PlaceCard key={place.id} place={place} index={index} />
          ))}
        </div>

        {filteredDestinations.length === 0 && (
          <div className="empty-message" role="status">
            <p>{t("dest.noResults")}</p>
            <button type="button" className="filter" onClick={reset}>
              {t("dest.reset")}
            </button>
          </div>
        )}
      </section>
    </main>
  );
}

export default Home;
