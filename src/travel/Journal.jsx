import { useContext } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { JournalContext, useSaved } from "./useSaved";
export default function Journal({ places }) {
  const { t } = useTranslation();
  const cloud = useContext(JournalContext);
  const [trips] = useSaved("voya-trips-v1", []);
  const [name, rename, warning] = useSaved("voya-name", "");
  return (
    <section className="journal">
      <div>
        <span className="eyebrow">{t("journal.title")}</span>
        <input
          aria-label={t("journal.name")}
          maxLength={38}
          value={name}
          onChange={(e) => rename(e.target.value)}
          placeholder={t("journal.name")}
        />
        <p>
          {t(warning ? "trip.warning" : cloud ? "cloud." + cloud.status : "journal.local")}{" "}
          <Link to="/privacy"><u>{t("nav.privacy")}</u></Link>
        </p>
      </div>
      <div>
        <div className="shelf-head">
          <h2>{t("nav.planner")}</h2>
          <Link to="/planner?new=1">+ {t("planner.newTrip")}</Link>
        </div>
        {trips.length === 0 && <p>{t("planner.noTripsText")}</p>}
        {trips.map((trip) => {
          const place = places.find(
            (p) => "place=" + p.id === trip.days[0]?.target,
          );
          return (
            <Link
              className="shelf-trip"
              key={trip.id}
              to={"/planner?trip=" + trip.id}
            >
              {place && (
                <img
                  loading="lazy"
                  src={place.image}
                  onError={(e) => {
                    e.currentTarget.hidden = true;
                  }}
                  alt=""
                />
              )}
              <div>
                <b>{trip.title || t("planner.newTrip")}</b>
                <small>
                  {trip.start && trip.start + " · "}
                  {t("planner.days")} · {trip.days.length}
                </small>
              </div>
              <ArrowUpRight size={18} />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
