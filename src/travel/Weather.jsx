import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { CloudSun } from "lucide-react";

function conditions(code) {
  if (code <= 3)
    return ["clear", "mainlyClear", "partlyCloudy", "overcast"][code];
  if (code < 50) return "fog";
  if (code < 60) return "drizzle";
  if (code < 70) return "rain";
  if (code < 80 || code === 85 || code === 86) return "snow";
  return code < 90 ? "showers" : "thunder";
}

export default function Weather({ coords }) {
  const { t } = useTranslation();
  const [current, setCurrent] = useState(null);
  const [lat, lon] = coords;
  useEffect(() => {
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), 9000);
    const url =
      "https://api.open-meteo.com/v1/forecast?latitude=" +
      lat +
      "&longitude=" +
      lon +
      "&current=temperature_2m,weather_code&timezone=auto";
    let active = true;
    fetch(url, { signal: abort.signal })
      .then((res) => res.ok ? res.json() : null)
      .then((data) => {
        const value = data?.current;
        const valid = typeof value?.time === "string" && Number.isFinite(Date.parse(value.time))
          && Number.isFinite(value.temperature_2m) && Number.isInteger(value.weather_code)
          && value.weather_code >= 0 && value.weather_code <= 99;
        if (active) setCurrent(valid ? value : false);
      })
      .catch(() => {
        if (active) setCurrent(false);
      })
      .finally(() => clearTimeout(timer));
    return () => {
      active = false;
      clearTimeout(timer);
      abort.abort();
    };
  }, [lat, lon]);
  return (
    <div className="conditions">
      <CloudSun size={24} />
      {current ? (
        <div>
          <b>
            {t("place.weather")} · {Math.round(current.temperature_2m)} °C ·{" "}
            {t("weather." + conditions(current.weather_code))}
          </b>
          <a href="https://open-meteo.com/">
            {t("weather.source", { time: current.time.replace("T", " ") })}
          </a>
        </div>
      ) : (
        t(current === false ? "place.weatherError" : "place.weatherLoading")
      )}
    </div>
  );
}
