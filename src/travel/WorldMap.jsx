import { useEffect, useState, useRef, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import countries from "../data/countries.json";
import { placeMeta } from "../data/placeMeta";
import { usePlaces } from "../lib/usePlaces";
import { getLocalizedPlace } from "../lib/placeLocalization";
import { useFavorites } from "../context/FavoritesContext";

export default function WorldMap() {
  const {
    t,
    i18n: { language: lang },
  } = useTranslation();
  const [params] = useSearchParams();
  const { places } = usePlaces();
  const { ids } = useFavorites();
  const [mode, setMode] = useState(
    params.has("country") || params.has("countries")
      ? "countries"
      : "destinations",
  );
  const [selected, setSelected] = useState(
    params.get("country") || params.get("place"),
  );
  const [query, setQuery] = useState("");
  const [failed, setFailed] = useState(false);
  const root = useRef(null);
  const instance = useRef(null);
  const points = useMemo(() => {
    const items =
      mode === "countries"
        ? countries.map((c) => ({
            id: c.code,
            name: c.name[lang],
            pos: c.latlng,
            url: "/countries/" + c.code,
          }))
        : places
            .filter(
              (p) =>
                placeMeta[p.id] && (mode !== "favorites" || ids.includes(p.id)),
            )
            .map((p) => ({
              id: String(p.id),
              name: getLocalizedPlace(p, lang).name,
              pos: placeMeta[p.id].coords,
              url: "/places/" + p.id,
              fav: ids.includes(p.id),
            }));
    return items
      .filter((item) =>
        item.name.toLowerCase().includes(query.toLowerCase().trim()),
      )
      .sort((a, b) => a.name.localeCompare(b.name, lang));
  }, [mode, lang, places, query, ids]);
  const active = points.find((p) => p.id === selected);
  useEffect(() => {
    const map = L.map(root.current, {
      scrollWheelZoom: false,
      minZoom: 1,
      worldCopyJump: true,
    }).setView([22, 20], 2);
    instance.current = map;
    let loaded = false;
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
    })
      .on("tileload", () => {
        loaded = true;
        setFailed(false);
      })
      .on("tileerror", () => {
        if (!loaded) setFailed(true);
      })
      .addTo(map);
    return () => {
      map.remove();
      instance.current = null;
    };
  }, []);
  useEffect(() => {
    const layer = L.layerGroup().addTo(instance.current);
    points.forEach((p) => {
      const label = document.createElement("span");
      label.textContent = p.name;
      L.circleMarker(p.pos, {
        radius: p.id === selected ? 12 : (L.Browser.touch ? 9 : 6),
        fillColor: p.id === selected ? "#ed800f" : p.fav ? "#c82356" : "#214cd2",
        className: p.id === selected ? "map-selected" : p.fav ? "map-saved" : "map-pin",
        color: "white",
        weight: 2,
        fillOpacity: 1,
      })
        .bindTooltip(label, { permanent: p.id === selected, direction: "top" })
        .on("click", () => setSelected(p.id))
        .addTo(layer);
    });
    return () => {
      layer.remove();
    };
  }, [points, selected]);
  useEffect(() => {
    if (active)
      instance.current.setView(active.pos, mode === "countries" ? 5 : 9);
    else instance.current.setView([22, 20], 2);
  }, [active, mode]);
  return (
    <main className="travel">
      <h1>{t("map.eyebrow")}</h1>
      <div className="catalog-tools map-controls">
        {["destinations", "countries", "favorites"].map((k) => (
          <button
            className={"filter " + (mode === k ? "active" : "")}
            key={k}
            aria-pressed={mode === k}
            onClick={() => {
              setMode(k);
              setSelected(null);
              setQuery("");
            }}
          >
            {t("nav." + k)}
          </button>
        ))}
        <button
          className="filter"
          onClick={() => {
            setSelected(null);
            instance.current.setView([22, 20], 2);
          }}
        >
          {t("map.resetView")}
        </button>
      </div>
      {failed && <p role="status">{t("map.error")}</p>}
      <div className="map-grid">
        <div className="world" ref={root} />
        <section className="panel">
          {active && (
            <Link className="place-button" to={active.url}>
              {active.name} ↗
            </Link>
          )}
          <input
            type="search"
            aria-label={t("common.search")}
            placeholder={t("common.search")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="map-list">
            {points.map((p) => (
              <button
                key={p.id}
                aria-pressed={p === active}
                onClick={() => setSelected(p.id)}
              >
                {p.name} {p.fav ? "♥" : ""}
              </button>
            ))}
            {!points.length && <p>{t("dest.noResults")}</p>}
          </div>
        </section>
      </div>
    </main>
  );
}
