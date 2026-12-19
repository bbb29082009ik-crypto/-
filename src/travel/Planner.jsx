import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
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
          name="label"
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
  const [id, select] = useState(trips[0]?.id);
  const trip = trips.find((item) => item.id === id);
  function create(e) {
    e.preventDefault();
    const title =
      new FormData(e.currentTarget).get("title").trim() ||
      options.find((o) => o.key === target)?.name;
    const next = {
      id: crypto.randomUUID(),
      title,
      start: "",
      days: [{ target, note: "" }],
      checklist: [],
      packing: [],
      expenses: [],
    };
    save([next, ...trips]);
    select(next.id);
    e.currentTarget.elements.namedItem("title").value = "";
  }
  function change(patch) {
    save(trips.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }
  function editDay(i, patch) {
    change({
      days: trip.days.map((d, j) => (i === j ? { ...d, ...patch } : d)),
    });
  }
  const choices = options.map((o) => (
    <option value={o.key} key={o.key}>
      {o.name}
    </option>
  ));
  return (
    <main className="travel">
      <span className="eyebrow">{t("planner.eyebrow")}</span>
      <h1>{emphasis(t("planner.title"))}</h1>
      <p>{warning ? t("trip.warning") : t("planner.subtitle")}</p>
      <form className="panel bar" onSubmit={create}>
        <label>
          {t("planner.newTrip")}
          <input name="title" placeholder={t("planner.tripTitlePlaceholder")} />
        </label>
        <label>
          {t("nav.destinations")}
          <select value={target} onChange={(e) => choose(e.target.value)}>
            {choices}
          </select>
        </label>
        <button className="chosen">{t("planner.create")}</button>
      </form>
      {!trip ? (
        <p>{t("planner.noTripsText")}</p>
      ) : (
        <>
          <div className="tool-links">
            {trips.map((item) => (
              <button
                key={item.id}
                className={item.id === id ? "chosen" : ""}
                onClick={() => select(item.id)}
              >
                {item.title || t("planner.newTrip")}
              </button>
            ))}
          </div>
          <div className="workspace">
            <section className="panel">
              <div className="fields">
                <label>
                  {t("planner.tripTitle")}
                  <input
                    value={trip.title}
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
                        {date && "· " + date.toLocaleDateString(lang)}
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
                      value={day.target}
                      onChange={(e) => editDay(i, { target: e.target.value })}
                    >
                      {choices}
                    </select>
                    <textarea
                      aria-label={t("planner.dayTitle")}
                      rows={3}
                      value={day.note}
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
                  change({ days: [...trip.days, { target, note: "" }] })
                }
              >
                {t("planner.addDay")} ·{" "}
                {options.find((o) => o.key === target)?.name}
              </button>
              <button
                onClick={() => {
                  if (window.confirm(t("planner.deleteConfirm"))) {
                    const rest = trips.filter((x) => x.id !== id);
                    save(rest);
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
