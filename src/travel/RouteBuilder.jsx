import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import { Check, Plus, ArrowRight } from "lucide-react";

import { placeMeta } from "../data/placeMeta";

export default function RouteBuilder({ place, stops }) {
  const { t } = useTranslation();
  const [picked, setPicked] = useState([]);
  const [length, setLength] = useState(3);
  const [warning, warn] = useState(false);
  const navigate = useNavigate();
  const daily = placeMeta[place.id]?.prices.economy;
  function toggle(i) {
    setPicked((order) =>
      order.includes(i) ? order.filter((x) => x !== i) : [...order, i],
    );
  }
  function create() {
    const days = Array.from({ length }, (_, i) => ({
      target: "place=" + place.id,
      note: picked
        .slice(
          Math.ceil((i * picked.length) / length),
          Math.ceil(((i + 1) * picked.length) / length),
        )
        .map((k) => stops[k])
        .join("\n"),
    }));
    const trip = {
      id: crypto.randomUUID(),
      title: place.name,
      start: "",
      days,
      checklist: [],
      packing: [],
      expenses: [],
    };
    try {
      const trips = JSON.parse(localStorage.getItem("voya-trips-v1") || "[]");
      const next = [trip, ...trips];
      localStorage.setItem("voya-trips-v1", JSON.stringify(next));
    } catch {
      warn(true);
      return;
    }
    navigate("/planner?trip=" + trip.id);
  }
  return (
    <div className="builder">
      {stops.map((name, i) => (
        <button
          type="button"
          key={i}
          aria-pressed={picked.includes(i)}
          onClick={() => toggle(i)}
        >
          <small>
            {picked.includes(i)
              ? String(picked.indexOf(i) + 1).padStart(2, "0")
              : "—"}
          </small>
          {name}
          {picked.includes(i) ? <Check /> : <Plus />}
        </button>
      ))}
      <div className="build-row">
        <label>
          {t("planner.days")}
          <select
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
          >
            {Array.from({ length: 14 }, (_, i) => (
              <option key={i}>{i + 1}</option>
            ))}
          </select>
        </label>
        {daily && (
          <Link to={"/budget?place=" + place.id + "&days=" + length}>
            {t("nav.budget")} ≈ ${daily * length} ↗
          </Link>
        )}
      </div>
      <p>{warning ? t("trip.warning") : t("route.hint")}</p>
      <button className="place-button" onClick={create}>
        {t("planner.create")}
        {picked.length > 0 ? " · " + picked.length : ""}{" "}
        <ArrowRight size={18} />
      </button>
    </div>
  );
}
