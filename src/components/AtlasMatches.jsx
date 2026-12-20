import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import countries from "../data/countries.json";

export default function AtlasMatches({ query }) {
  const { t, i18n } = useTranslation();
  const list = countries
    .filter((country) =>
      [...Object.values(country.name), country.capital, country.code].some(
        (name) => name?.toLowerCase().includes(query),
      ),
    )
    .slice(0, 5);
  if (!list.length) return null;
  return (
    <div className="tool-links">
      <strong>{t("nav.countries")}</strong>
      {list.map((c) => (
        <Link key={c.code} to={"/countries/" + c.code}>
          {c.name[i18n.language]} ↗
        </Link>
      ))}
    </div>
  );
}
