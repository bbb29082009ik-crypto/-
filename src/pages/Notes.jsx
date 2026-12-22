import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import "../notes.css";

const notes = {
  en: {
    privacy: [
      [
        "cloud.guest",
        "journal.local",
      ],
      [
        "Shared devices",
        "cloud.shared",
      ],
      [
        "Outside services",
        "Open-Meteo receives the coordinates of the place you’re viewing. OpenStreetMap receives requests for the area shown on the map. Services that supply images, fonts, guides and exchange rates can also see your IP address when your browser connects.",
      ],
      [
        "Clearing your data",
        "cloud.clear",
      ],
    ],
    terms: [
      [
        "Planning a trip",
        "Use Voya to compare destinations and put together a day-by-day itinerary. Adding a stop to your plan doesn’t reserve a ticket, a room or a tour.",
      ],
      [
        "Your budget",
        "Daily costs and exchange rates are estimates. Check the fare, fees and currency conversion with your provider before paying.",
      ],
      [
        "Before you go",
        "A map pin shows a location. Check the actual route, opening hours and weather before setting off. Confirm entry requirements with the destination’s authorities.",
      ],
    ],
  },
  ru: {
    privacy: [
      [
        "cloud.guest",
        "journal.local",
      ],
      [
        "Общий доступ",
        "cloud.shared",
      ],
      [
        "Внешние сервисы",
        "Чтобы показать погоду, Voya передаёт Open-Meteo координаты выбранного места. OpenStreetMap получает запросы на показ нужного участка карты. Когда браузер загружает изображения, шрифты, путеводители и курсы валют, поставщики этих данных тоже могут видеть ваш IP-адрес.",
      ],
      [
        "Как удалить данные",
        "cloud.clear",
      ],
    ],
    terms: [
      [
        "План поездки",
        "В Voya можно сравнить направления и составить маршрут по дням. Билеты, номера в отелях и экскурсии нужно бронировать отдельно.",
      ],
      [
        "Бюджет",
        "Дневные расходы и курсы валют служат ориентиром. До оплаты уточните стоимость билетов и комиссии у продавца, а курс обмена — в банке.",
      ],
      [
        "Перед выездом",
        "Метка на карте показывает расположение места. Проверьте, как туда добраться, уточните часы работы и посмотрите прогноз погоды. Правила въезда сверьте с информацией на сайте консульства.",
      ],
    ],
  },
  ky: {
    privacy: [
      [
        "cloud.guest",
        "journal.local",
      ],
      [
        "Орток түзмөк",
        "cloud.shared",
      ],
      [
        "Тышкы кызматтар",
        "Аба ырайын көрсөтүү үчүн Open-Meteo сиз тандаган жердин координаттарын алат. OpenStreetMap картада көрүнгөн аймак боюнча сурам алат. Браузер сүрөттөрдү, ариптерди, жол көрсөткүчтөрдү жана валюта курстарын жүктөгөндө, бул кызматтар да IP дарегиңизди көрө алат.",
      ],
      [
        "Маалыматты өчүрүү",
        "cloud.clear",
      ],
    ],
    terms: [
      [
        "Сапарды пландоо",
        "Voya аркылуу багыттарды салыштырып, ар бир күндүн планын түзө аласыз. Жерди планга кошкондо билет, мейманканадагы бөлмө же экскурсия брондолбойт.",
      ],
      [
        "Бюджет",
        "Күнүмдүк чыгымдар жана валюта курстары болжол менен көрсөтүлөт. Төлөөдөн мурун билеттин баасын жана кошумча төлөмдөрдү сатуучудан, алмашуу курсун банктан тактаңыз.",
      ],
      [
        "Жолго чыгарда",
        "Картадагы белги сиз тандаган жердин жайгашкан ордун көрсөтөт. Ал жакка кантип жетериңизди, иш убактысын жана аба ырайын тактаңыз. Өлкөгө кирүү талаптарын консулдуктун сайтынан текшериңиз.",
      ],
    ],
  },
};

export default function Notes({ kind }) {
  const { t, i18n } = useTranslation();
  const sections = (notes[i18n.resolvedLanguage] ?? notes.en)[kind];
  const related = kind === "privacy" ? "terms" : "privacy";

  return (
    <main className="notes-page">
      <h1>{t("nav." + kind)}</h1>
      {kind === "privacy" && <section><h2>{t("nav.account")}</h2><p>{t("about.privacyText")}</p></section>}
      {sections.map(([heading, body]) => (
        <section key={heading}>
          <h2>{heading === "cloud.guest" ? t(heading) : heading}</h2>
          <p>{body.startsWith("cloud.") || body === "journal.local" ? t(body) : body}</p>
        </section>
      ))}
      <nav>
        <Link to="/about">{t("nav.about")}</Link>
        <Link to={"/" + related}>{t("nav." + related)}</Link>
      </nav>
    </main>
  );
}
