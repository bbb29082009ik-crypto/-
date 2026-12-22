import { ArrowRight } from "lucide-react";
import { budgetTotal, tripBudgetKey } from "../lib/pricing";
import { useState, useEffect } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { emphasis } from "../lib/text";
import { useGuides } from "../lib/usePlaces";
import countries from "../data/countries.json";
import { placeMeta } from "../data/placeMeta";
import { useSaved } from "./useSaved";

function validRates(rates, date) {
  return Number.isFinite(date) && date > 0 && date <= Date.now() + 86400000 &&
    rates?.USD === 1 && rates.KGS > 0 && Object.entries(rates).every(([code, rate]) =>
      /^[A-Z]{3}$/.test(code) && Number.isFinite(rate) && rate > 0);
}

function useRates() {
  const [state, setState] = useState({ rates: { USD: 1 } });
  useEffect(() => {
    let active = true;
    async function load() {
      let cached;
      try {
        cached = JSON.parse(localStorage.getItem("voya-fx"));
        if (!validRates(cached?.rates, cached?.date) || !Number.isFinite(cached.saved)
            || cached.saved > Date.now()) cached = null;
      } catch {
        /* private mode */
      }
      try {
        if (!cached || Date.now() - cached.saved > 86400000) {
          const data = await fetch("https://open.er-api.com/v6/latest/USD", {
            signal: AbortSignal.timeout(9000),
          }).then((r) => r.ok ? r.json() : null);
          if (data.result !== "success" || !validRates(data.rates, data.time_last_update_unix * 1000)) throw Error();
          cached = {
            saved: Date.now(),
            date: data.time_last_update_unix * 1000,
            rates: data.rates,
          };
          try {
            localStorage.setItem("voya-fx", JSON.stringify(cached));
          } catch {
            /* optional cache */
          }
        }
        if (active) setState(cached);
      } catch {
        if (active)
          setState(
            cached?.rates
              ? { ...cached, stale: true }
              : { rates: { USD: 1 }, error: true },
          );
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);
  return state;
}

function defaults(key, tier) {
  const daily = placeMeta[key]?.prices[tier];
  return {
    key,
    tier,
    daily: daily ?? "",
    days: 7,
    travelers: 1,
    flightPerPerson: "",
    extrasTotal: "",
  };
}
export default function Budget() {
  const {
    t,
    i18n: { language: lang },
  } = useTranslation();
  const [params] = useSearchParams();
  const { state } = useLocation();
  const guides = useGuides();
  const candidate = params.get("place") || params.get("country");
  const target =
    guides.some((p) => String(p.id) === candidate) ||
    countries.some((c) => c.code === candidate)
      ? candidate
      : "1";
  const requestedDays = Number(params.get("days"));
  const linked =
    Number.isInteger(requestedDays) &&
    requestedDays > 0 &&
    requestedDays <= 10000;
  const trip = params.get("trip");
  const [form, save, warning] = useSaved(
    linked
      ? tripBudgetKey(target, trip || "guide", requestedDays)
      : "voya-budget-" + target + (state?.fromCover ? "-cover" : ""),
    {
      ...defaults(target, "economy"),
      ...(linked ? { days: requestedDays } : {}),
    },
  );
  const { key, tier } = form;
  const { rates, date, stale, error } = useRates();
  const [currency, setCurrency] = useState("USD");
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("KGS");
  const [amount, setAmount] = useState(100);
  const options = Object.keys(rates)
    .sort()
    .map((code) => <option key={code}>{code}</option>);
  const money = (value, code) =>
    new Intl.NumberFormat(lang, {
      style: "currency",
      currency: code,
      maximumFractionDigits: 2,
    }).format(value);
  const travelers = Number(form.travelers),
    days = Number(form.days);
  const total = budgetTotal(form);
  const valid = total !== null;
  const update = (field, value) => save({ ...form, [field]: value });
  const input = (field, min = 0) => (
    <label key={field}>
      {t("budget." + field)}
      <input
        type="number"
        inputMode={min ? "numeric" : "decimal"}
        step={min ? 1 : "0.01"}
        min={min}
        value={form[field]}
        readOnly={linked && !!trip && field === "days"}
        placeholder={min ? "1" : "0"}
        onChange={(e) =>
          update(
            field,
            e.target.value === ""
              ? ""
              : Math.min(1e9, Math.max(0, Number(e.target.value))),
          )
        }
      />
    </label>
  );
  return (
    <main className="travel money-page">
      <h1>{emphasis(t("budget.title"))}</h1>
      {warning && <p>{t("trip.warning")}</p>}
      <div className="workspace">
        <section className="panel">
          <div className="bar">
            <h2>{t("budget.trip")}</h2>
            <b>USD</b>
          </div>
          <label>
            {t("nav.destinations")}
            <select
              value={key}
              disabled={(linked && !!trip) || !!state?.fromCover}
              onChange={(e) =>
                save({
                  ...form,
                  key: e.target.value,
                  daily: placeMeta[e.target.value]?.prices[tier] ?? "",
                })
              }
            >
              <optgroup label={t("nav.destinations")}>
                {guides.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} · {p.country}
                  </option>
                ))}
              </optgroup>
              <optgroup label={t("nav.countries")}>
                {countries.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name[lang]}
                  </option>
                ))}
              </optgroup>
            </select>
          </label>
          {placeMeta[key] && (
            <div className="bar budget-levels">
              {["economy", "comfort", "luxury"].map((k) => (
                <button
                  className={tier === k ? "chosen" : ""}
                  aria-pressed={tier === k}
                  key={k}
                  onClick={() =>
                    save({ ...form, tier: k, daily: placeMeta[key].prices[k] })
                  }
                >
                  {t("budget." + (k === "comfort" ? "comfortLevel" : k))}
                </button>
              ))}
            </div>
          )}
          <div className="fields">
            {input("days", 1)}
            {input("travelers", 1)}
            {input("daily")}
            {input("flightPerPerson")}
            {input("extrasTotal")}
          </div>
          <small>{t("common.estimatedNote")}</small>
        </section>
        <aside className="panel bill">
          <label>
            {t("currency.label")}
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
            >
              {options}
            </select>
          </label>
          <div className="bill-total">
            <span>{t("budget.total")}</span>
            <strong aria-live="polite">
              {valid ? money(total * rates[currency], currency) : "—"}
            </strong>
          </div>
          {valid ? (
            <dl className="bill-breakdown">
              <div>
                <dt>{t("budget.perPerson")}</dt>
                <dd>{money((total * rates[currency]) / travelers, currency)}</dd>
              </div>
              <div>
                <dt>{t("budget.perDay")}</dt>
                <dd>{money((total * rates[currency]) / days, currency)}</dd>
              </div>
            </dl>
          ) : (
            <p>{t("budget.missing")}</p>
          )}
          {!Number(form.flightPerPerson) && <p>{t("budget.flightWarning")}</p>}
          {!trip && days > 90 && <p>{t("budget.long")}</p>}
          {(trip || (valid && days <= 90)) && (
            <Link
              state={
                trip
                  ? null
                  : { budget: form, stops: key === target ? state?.stops : [] }
              }
              className="place-button"
              to={
                trip
                  ? "/planner?trip=" + encodeURIComponent(trip)
                  : "/planner?" +
                    (placeMeta[key] ? "place" : "country") +
                    "=" +
                    key
              }
            >
              {t(trip ? "budget.return" : "budget.plan")} <ArrowRight size={18} aria-hidden="true" />
            </Link>
          )}
        </aside>
      </div>
      <section className="panel">
        <h2>{t("trip.convert")}</h2>
        {date ? (
          <div className="catalog-tools">
            <input
              type="number"
              inputMode="decimal"
              min="0"
              aria-label={t("trip.amount")}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <select
              aria-label={t("trip.from")}
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            >
              {options}
            </select>
            <button
              onClick={() => {
                setFrom(to);
                setTo(from);
              }}
              aria-label={t("trip.swap")}
            >
              ⇄
            </button>
            <select
              aria-label={t("trip.to")}
              value={to}
              onChange={(e) => setTo(e.target.value)}
            >
              {options}
            </select>
            <b>
              {amount !== "" && amount >= 0
                ? money((amount * rates[to]) / rates[from], to)
                : "—"}
            </b>
          </div>
        ) : (
          <p>{t(error ? "currency.noRates" : "common.loading")}</p>
        )}
        {stale && <p>{t("currency.cached")}</p>}
        <small>
          <a href="https://www.exchangerate-api.com/">
            Rates by ExchangeRate-API
          </a>{" "}
          {date
            ? t("currency.updated", {
                date: new Date(date).toLocaleDateString(lang),
              })
            : ""}
        </small>
      </section>
    </main>
  );
}
