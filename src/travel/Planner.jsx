import { budgetTotal, tripBudgetKey, buildDays } from "../lib/pricing";
import { placeMeta } from "../data/placeMeta";
import { useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Plus, Trash2 } from "lucide-react";
import countries from "../data/countries.json";
import { useGuides } from "../lib/usePlaces";
import { emphasis } from "../lib/text";
import { useSaved } from "./useSaved";

function Items({ kind, rows, update }) {
  const { t } = useTranslation();
  const expense = kind === "expenses";
  function add(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const label = data.get("label").trim();
    if (!label) return;
    update([
      ...rows,
      { label, amount: Number(data.get("amount")), done: false },
    ]);
    e.currentTarget.reset();
  }
  return (
    <section className="panel">
      <h2>{t("planner." + kind)}</h2>
      {rows.map((item, i) => (
        <div className="bar task" key={i}>
          <label>
            {!expense && (
              <input
                type="checkbox"
                checked={item.done}
                onChange={() =>
                  update(
                    rows.map((r, j) => (j === i ? { ...r, done: !r.done } : r)),
                  )
                }
              />
            )}
            {item.done ? <s>{item.label}</s> : item.label}
          </label>
          {expense && <b>${item.amount.toFixed(2)}</b>}
          <button
            aria-label={t("common.delete") + " " + item.label}
            onClick={() => update(rows.filter((_, j) => i !== j))}
          >
            <Trash2 size={16} />
          </button>
        </div>
      ))}
      <form className="bar" onSubmit={add}>
        <input
          name="label" maxLength={300}
          required
          aria-label={t("planner." + kind)}
          placeholder={t(
            "planner." +
              (expense ? "expensePlaceholder" : kind + "Placeholder"),
          )}
        />
        {expense && (
          <input
            name="amount"
            type="number"
            step=".01"
            min="0"
            required
            aria-label="USD"
            placeholder="USD"
          />
        )}
        <button className="chosen" aria-label={t("common.add")}>
          <Plus size={18} />
        </button>
      </form>
      {expense && (
        <b>
          {t("planner.totalExpenses")} · $
          {rows.reduce((v, item) => v + item.amount, 0).toFixed(2)}
        </b>
      )}
    </section>
  );
}

function savedTotal(trip) {
  const key = trip.days[0].target.split("=")[1];
  try {
    const saved = JSON.parse(
      localStorage.getItem(tripBudgetKey(key, trip.id, trip.days.length)),
    );
    return saved?.key === key && saved.days === trip.days.length
      ? budgetTotal(saved)
      : null;
  } catch {
    return null;
  }
}

export default function Planner() {
  const {
    t,
    i18n: { language: lang },
  } = useTranslation();
  const [params] = useSearchParams();
  const guides = useGuides();
  const options = [
    ...guides.map((p) => ({ key: "place=" + p.id, name: p.name })),
    ...countries.map((c) => ({ key: "country=" + c.code, name: c.name[lang] })),
  ];
  const incoming = options.find((o) => o.key === params.toString());
  const [target, choose] = useState(incoming?.key || options[0]?.key);
  const [trips, save, warning] = useSaved("voya-trips-v1", []);
  const [selectedId, select] = useState(
    trips.find((x) => x.id === params.get("trip"))?.id ?? trips[0]?.id,
  );
  const trip = trips.find((item) => item.id === selectedId) ?? trips[0];
  const id = trip?.id;
  const prices =
    trip?.days.map(
      (day) => placeMeta[day.target.split("=")[1]]?.prices.economy,
    ) ?? [];
  const baseline =
    prices.length && prices.every(Number.isFinite)
      ? prices.reduce((a, b) => a + b, 0)
      : null;
  const single = trip?.days.every((day) => day.target === trip.days[0].target);
  const custom = single ? savedTotal(trip) : null;
  const estimate = custom ?? baseline;
  const navigate = useNavigate();
  const { state } = useLocation();
  const [budgetWarning, warn] = useState(false);
  const budget = state?.budget;
  const draft =
    target === incoming?.key &&
    budget?.key === target?.split("=")[1] &&
    budgetTotal(budget) !== null &&
    budget.days <= 90
      ? budget
      : null;
  const preview = guides.find(p => "place=" + p.id === target);
  const cover = guides.find((p) => "place=" + p.id === trip?.days[0].target);
  const [creating, setCreating] = useState(
    !trip || !!incoming || params.has("new"),
  );
  function create(e) {
    e.preventDefault();
    const title =
      new FormData(e.currentTarget).get("title").trim() ||
      options.find((o) => o.key === target)?.name;
    const next = {
      id: crypto.randomUUID(),
      title,
      start: "",
      days: buildDays(target, draft?.days ?? 1, draft ? state.stops : []),
      checklist: [],
      packing: [],
      expenses: [],
    };
    if (draft) {
      try {
        localStorage.setItem(
          tripBudgetKey(draft.key, next.id, next.days.length),
          JSON.stringify(draft),
        );
      } catch {
        warn(true);
      }
    }
    save(current => [next, ...current]);
    navigate("/planner?trip=" + next.id, { replace: true });
    select(next.id);
    setCreating(false);
    choose(next.days[0].target);
    e.currentTarget.elements.namedItem("title").value = "";
  }
  function change(patch) {
    save(current => current.map(item => {
      if (item.id !== id) return item;
      return { ...item, ...(typeof patch === "function" ? patch(item) : patch) };
    }));
  }
  function editDay(i, patch) {
    change(current => ({
      days: current.days.map((d, j) => (i === j ? { ...d, ...patch } : d)),
    }));
  }
  const [activeDay, activate] = useState(null);
  const choices = options.map((o) => (
    <option value={o.key} key={o.key}>
      {o.name}
    </option>
  ));
  return (
    <main className="travel trip-book">
      <h1>{emphasis(t("planner.title"))}</h1>
      {(warning || budgetWarning) && <p role="alert">{t("trip.warning")}</p>}
      {trip && (
        <button
          className="new-toggle"
          aria-expanded={creating}
          onClick={() => setCreating(!creating)}
        >
          {creating ? "− " : "+ "}
          {t("planner.newTrip")}
        </button>
      )}
      {(creating || !trip) && (
        <section className="trip-start">
          <div className="trip-preview" aria-hidden="true">
            {preview && <img src={preview.image} alt="" />}
            <svg viewBox="0 0 170 70" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="8" cy="58" r="5" />
              <path d="M14 58 C65 58 53 6 80 23 S121 56 148 15" strokeDasharray="5 5" />
              <path d="M140 10 164 3 154 27 150 15Z" fill="currentColor" />
            </svg>
            <strong>{options.find(o => o.key === target)?.name}</strong>
          </div>
          <form className="trip-create" onSubmit={create}>
            {!trip && <p>{t("planner.noTripsText")}</p>}
            <label>
              {t("planner.newTrip")}
              <input
                name="title" maxLength={500}
                placeholder={t("planner.tripTitlePlaceholder")}
              />
            </label>
            <label>
              {t("nav.destinations")}
              <select value={target} onChange={(e) => choose(e.target.value)}>
                {choices}
              </select>
            </label>
            {draft && (
              <small>
                {t("planner.days")} · {draft.days} <br />
                {t("budget.group")} ≈ ${budgetTotal(draft)}
              </small>
            )}
            <button className="chosen">{t("planner.create")}</button>
          </form>
        </section>
      )}
      {trip && (
        <>
          {trips.length > 1 && (
            <div className="tool-links">
              {trips.map((item) => (
                <button
                  key={item.id}
                  className={item.id === id ? "chosen" : ""}
                  onClick={() => {
                    select(item.id);
                    choose(item.days[0].target);
                    setCreating(false);
                  }}
                >
                  {item.title || t("planner.newTrip")}
                </button>
              ))}
            </div>
          )}
          <div className="trip-cover">
            {cover && (
              <img
                src={cover.image}
                alt=""
                onError={(e) => {
                  e.currentTarget.hidden = true;
                }}
              />
            )}
            <div>
              <small>
                {trip.start && trip.start + " · "}
                {t("planner.days")} · {trip.days.length}
              </small>
              <h2>{trip.title || t("planner.newTrip")}</h2>
            </div>
            <div>
              {estimate !== null && (
                <>
                  <small>
                    {t(custom === null ? "route.cost" : "budget.group")}
                  </small>
                  <strong>≈ ${estimate}</strong>
                </>
              )}
              {single && (
                <Link
                  to={
                    "/budget?" +
                    trip.days[0].target +
                    "&days=" +
                    trip.days.length +
                    "&trip=" +
                    trip.id
                  }
                >
                  {t("nav.budget")} ↗
                </Link>
              )}
            </div>
          </div>
          <div className="workspace">
            <section className="panel">
              <div className="fields">
                <label>
                  {t("planner.tripTitle")}
                  <input
                    maxLength={500} value={trip.title}
                    onChange={(e) => change({ title: e.target.value })}
                  />
                </label>
                <label>
                  {t("planner.startDate")}
                  <input
                    type="date"
                    value={trip.start}
                    onChange={(e) => change({ start: e.target.value })}
                  />
                </label>
              </div>
              <h2>{t("planner.itinerary")}</h2>
              {trip.days.map((day, i) => {
                const date = trip.start
                  ? new Date(trip.start + "T12:00:00")
                  : null;
                if (date) date.setDate(date.getDate() + i);
                return (
                  <div className="day" key={i}>
                    <div className="bar">
                      <b>
                        {t("planner.day", { number: i + 1 })}{" "}
                        {date && "· " + date.toLocaleDateString(lang)}{" "}
                        {custom === null && prices[i] && (
                          <span className="day-rate"> · ≈ ${prices[i]}</span>
                        )}
                      </b>
                      {trip.days.length > 1 && (
                        <button
                          onClick={() =>
                            change({
                              days: trip.days.filter((_, j) => j !== i),
                            })
                          }
                        >
                          {t("planner.removeDay")}
                        </button>
                      )}
                    </div>
                    <select
                      aria-label={t("planner.choosePlace")}
                      onPointerDown={() => activate(i)}
                      onFocus={() => activate(i)}
                      onBlur={() => activate(null)}
                      value={day.target}
                      onChange={(e) => editDay(i, { target: e.target.value })}
                    >
                      {activeDay === i || trip.days.length <= 10 ? choices : (
                        <option value={day.target}>{options.find(o => o.key === day.target)?.name}</option>
                      )}
                    </select>
                    <textarea
                      aria-label={t("planner.dayTitle")}
                      rows={3}
                      maxLength={5000} value={day.note}
                      placeholder={t("planner.itemPlaceholder")}
                      onChange={(e) => editDay(i, { note: e.target.value })}
                    />
                    <div className="bar">
                      <Link
                        to={day.target
                          .replace("place=", "/places/")
                          .replace("country=", "/countries/")}
                      >
                        {t("planner.openPlace")} ↗
                      </Link>
                      <Link to={"/budget?" + day.target}>
                        {t("nav.budget")} ↗
                      </Link>
                      <Link to={"/map?" + day.target}>{t("nav.map")} ↗</Link>
                    </div>
                  </div>
                );
              })}
              <button
                className="chosen"
                onClick={() =>
                  change({
                    days: [
                      ...trip.days,
                      { target: trip.days.at(-1).target, note: "" },
                    ],
                  })
                }
              >
                {t("planner.addDay")} ·{" "}
                {options.find((o) => o.key === trip.days.at(-1).target)?.name}
              </button>
              <button
                onClick={() => {
                  if (window.confirm(t("planner.deleteConfirm"))) {
                    const rest = trips.filter((x) => x.id !== id);
                    save(current => current.filter(x => x.id !== id));
                    select(rest[0]?.id);
                  }
                }}
              >
                {t("planner.deleteTrip")}
              </button>
            </section>
            <aside>
              {["checklist", "packing", "expenses"].map((kind) => (
                <Items
                  key={kind + id}
                  kind={kind}
                  rows={trip[kind]}
                  update={(items) => change({ [kind]: items })}
                />
              ))}
            </aside>
          </div>
        </>
      )}
    </main>
  );
}
