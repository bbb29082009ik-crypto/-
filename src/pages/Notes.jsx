import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import "../notes.css";

const notes = {
  en: {
    privacy: [
      [
        "Your journal",
        "You can leave your name blank. This browser stores your name, guest favorites, itineraries, notes, lists and budgets on this device. It also remembers your language and theme and keeps a copy of exchange rates.",
      ],
      [
        "Shared devices",
        "Anyone using the same browser profile can open your journal. Keep passport numbers and card details out of your notes. Your plans don’t sync across devices.",
      ],
      [
        "Outside services",
        "Open-Meteo receives the coordinates of the place you’re viewing. OpenStreetMap receives requests for the area shown on the map. Services that supply images, fonts, guides and exchange rates can also see your IP address when your browser connects.",
      ],
      [
        "Clearing your data",
        "To remove your name, erase it in the journal. To delete all saved plans and settings, close Voya and clear this site’s data in your browser settings. Save a copy of anything you need first.",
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
        "Ваш дневник",
        "Имя можно не указывать. Браузер сохраняет на этом устройстве ваше имя, гостевое избранное, маршруты, заметки, списки и бюджеты. Здесь же хранятся настройки языка и темы, а также копия курсов валют.",
      ],
      [
        "Общий доступ",
        "Любой, кто пользуется тем же профилем браузера, может открыть ваш дневник. Не записывайте в нём паспортные данные и номера карт. Планы не синхронизируются между устройствами.",
      ],
      [
        "Внешние сервисы",
        "Чтобы показать погоду, Voya передаёт Open-Meteo координаты выбранного места. OpenStreetMap получает запросы на показ нужного участка карты. Когда браузер загружает изображения, шрифты, путеводители и курсы валют, поставщики этих данных тоже могут видеть ваш IP-адрес.",
      ],
      [
        "Как удалить данные",
        "Чтобы убрать имя, сотрите его в дневнике. Чтобы удалить все планы и настройки, закройте Voya и очистите данные этого сайта в настройках браузера. Заранее скопируйте всё, что хотите оставить.",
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
        "Күндөлүгүңүз",
        "Атыңызды жазбай эле койсоңуз болот. Браузер атыңызды, конок катары тандалган жерлерди, маршруттарды, жазууларды, тизмелерди жана бюджеттерди ушул түзмөктө сактайт. Тил жана тема жөндөөлөрү, ошондой эле валюта курстарынын көчүрмөсү да ушул жерде сакталат.",
      ],
      [
        "Орток түзмөк",
        "Браузердеги бир эле профилди колдонгон ар бир адам күндөлүгүңүздү ача алат. Паспорттун жана банк картасынын номерлерин жазбаңыз. Пландарыңыз башка түзмөктөргө автоматтык түрдө көчүрүлбөйт.",
      ],
      [
        "Тышкы кызматтар",
        "Аба ырайын көрсөтүү үчүн Open-Meteo сиз тандаган жердин координаттарын алат. OpenStreetMap картада көрүнгөн аймак боюнча сурам алат. Браузер сүрөттөрдү, ариптерди, жол көрсөткүчтөрдү жана валюта курстарын жүктөгөндө, бул кызматтар да IP дарегиңизди көрө алат.",
      ],
      [
        "Маалыматты өчүрүү",
        "Атыңызды күндөлүктөн өчүрө аласыз. Бардык пландарды жана жөндөөлөрдү өчүрүү үчүн Voya сайтын жаап, браузердин жөндөөлөрүнөн ушул сайттын дайындарын тазалаңыз. Керектүү маалыматты алдын ала көчүрүп алыңыз.",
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
          <h2>{heading}</h2>
          <p>{body}</p>
        </section>
      ))}
      <nav>
        <Link to="/about">{t("nav.about")}</Link>
        <Link to={"/" + related}>{t("nav." + related)}</Link>
      </nav>
    </main>
  );
}
