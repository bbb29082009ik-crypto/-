import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowUpRight, Globe2 } from "lucide-react";
import countries from "../data/countries.json";
import { placeMeta } from "../data/placeMeta";
import { useGuides } from "../lib/usePlaces";
import { emphasis } from "../lib/text";
import PlaceCard from "../components/PlaceCard";
import NotFound from "../pages/NotFound";

function Country({ country }) {
  const {
    t,
    i18n: { language: lang },
  } = useTranslation();
  const guides = useGuides().filter(
    (p) => placeMeta[p.id]?.code === country.code,
  );
  const neighbors = countries.filter((c) => country.borders.includes(c.code3));
  const facts = [
    ["capital", country.capital],
    ["region", t("area." + country.region)],
    [
      "currency",
      country.currencies.map((c) => c.code + " · " + c.name[lang]).join(", "),
    ],
    ["languages", country.languages.map((l) => l.name[lang]).join(", ")],
    ["timezones", country.timezones.join(", ")],
    ["callingCode", country.callingCode],
    ["area", country.area.toLocaleString(lang) + " km²"],
  ];
  return (
    <main className="travel">
      <Link to="/countries">← {t("country.back")}</Link>
      <h1>
        <img width="68" src={country.flagSmall} alt="" /> {country.name[lang]}
      </h1>
      <div className="tool-links">
        {["map", "planner", "budget"].map((key) => (
          <Link key={key} to={"/" + key + "?country=" + country.code}>
            {t("nav." + key)}
          </Link>
        ))}
      </div>
      <dl className="facts">
        {facts.map(([key, value]) => (
          <div key={key}>
            <dt>{t("country." + key)}</dt>
            <dd>{value || "—"}</dd>
          </div>
        ))}
      </dl>
      {neighbors.length > 0 && (
        <>
          <h2>{t("country.neighbors")}</h2>
          <div className="tool-links">
            {neighbors.map((n) => (
              <Link key={n.code} to={"/countries/" + n.code}>
                {n.name[lang]}
              </Link>
            ))}
          </div>
        </>
      )}
      <h2>{t("country.destinations")}</h2>
      {guides.length ? (
        <div className="destination-grid">
          {guides.map((p, i) => (
            <PlaceCard key={p.id} place={p} index={i} />
          ))}
        </div>
      ) : (
        <p>{t("country.noDestinationsText")}</p>
      )}
      <small>
        {t("common.source")} · mledoze/countries · countrydataapi.com · FlagCDN
      </small>
    </main>
  );
}

export default function Atlas() {
  const { code } = useParams();
  const {
    t,
    i18n: { language: lang },
  } = useTranslation();
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("");
  const [compare, setCompare] = useState([]);
  if (code) {
    const country = countries.find((c) => c.code === code.toUpperCase());
    return country ? <Country country={country} /> : <NotFound />;
  }
  const list = countries
    .filter(
      (c) =>
        (!region || c.region === region) &&
        [...Object.values(c.name), c.code, c.capital].some((s) =>
          s?.toLowerCase().includes(query.trim().toLowerCase()),
        ),
    )
    .sort((a, b) => a.name[lang].localeCompare(b.name[lang], lang));
  return (
    <main className="travel">
      <span className="eyebrow">
        <Globe2 size={16} /> {t("countries.eyebrow")}
      </span>
      <h1>{emphasis(t("countries.title"))}</h1>
      <div className="catalog-tools">
        <input
          type="search"
          placeholder={t("countries.search")}
          aria-label={t("countries.search")}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          aria-label={t("countries.allRegions")}
          value={region}
          onChange={(e) => setRegion(e.target.value)}
        >
          <option value="">{t("countries.allRegions")}</option>
          {["Africa", "Americas", "Asia", "Europe", "Oceania"].map((r) => (
            <option key={r} value={r}>
              {t("area." + r)}
            </option>
          ))}
        </select>
        <b>{t("countries.results", { count: list.length })}</b>
        <Link className="place-button" to="/map?countries=1">
          {t("nav.map")} ↗
        </Link>
      </div>
      {compare.length > 0 && (
        <section className="panel">
          <div className="bar">
            <b>{t("countries.compare", { count: compare.length })} / 3</b>
            <button onClick={() => setCompare([])}>
              {t("countries.clearCompare")}
            </button>
          </div>
          <div className="facts">
            {compare.map((c) => (
              <div key={c.code}>
                <b>{c.name[lang]}</b>
                <p>
                  {c.capital} · {c.area.toLocaleString(lang)} km²
                </p>
                <p>
                  {c.currencies.map((v) => v.code).join(", ")} ·{" "}
                  {c.timezones.join(", ")}
                </p>
                <p>
                  {t("compare.budget")} ·{" "}
                  {(() => {
                    const costs = Object.values(placeMeta)
                      .filter((place) => place.code === c.code)
                      .map((place) => place.prices.comfort);
                    return costs.length
                      ? "≈ $" +
                          Math.round(
                            costs.reduce((a, b) => a + b, 0) / costs.length,
                          )
                      : "—";
                  })()}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
      {!list.length && <p>{t("countries.noResults")}</p>}
      <div className="atlas-grid">
        {list.map((c) => (
          <article key={c.code}>
            <Link to={"/countries/" + c.code}>
              <img
                loading="lazy"
                width="44"
                height="30"
                src={c.flagSmall}
                alt=""
              />
              <ArrowUpRight size={20} />
              <h3>{c.name[lang]}</h3>
              <p>
                {c.capital} · {c.currencies[0].code}
              </p>
            </Link>
            <label>
              <input
                type="checkbox"
                checked={compare.includes(c)}
                disabled={compare.length === 3 && !compare.includes(c)}
                onChange={(e) =>
                  setCompare(
                    e.target.checked
                      ? [...compare, c]
                      : compare.filter((n) => n !== c),
                  )
                }
              />
              {t("common.compare")}
            </label>
          </article>
        ))}
      </div>
    </main>
  );
}
