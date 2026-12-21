export const origin = "https://voya-atlas.vercel.app";

const copy = {
  en: {
    home: ["Travel guides and trip planning", "Compare destinations, choose sights and estimate a travel budget for your group."],
    destinations: ["Destination guides", "Explore beach, city and mountain trips by daily cost and find the best time to go."],
    countries: ["World atlas", "Find capitals, currencies, languages and neighbouring countries."],
    places: ["Travel guide", "What to see in @, when to visit and how much to budget per day."],
    country: ["Country guide", "Explore @. Check the capital, currency, languages and location on the map."],
    budget: ["Trip budget calculator", "Estimate daily expenses, flights and extras for the whole group."],
    map: ["World map", "Locate a destination on the map and explore nearby countries."],
    about: ["About Voya", "How Voya estimates travel costs and stores your trip plans."],
  },
  ru: {
    home: ["Путеводители и планирование поездок", "Сравните направления, выберите достопримечательности и рассчитайте бюджет для всей группы."],
    destinations: ["Куда поехать", "Сравните расходы за день в городе, в горах и на море. Узнайте, когда лучше ехать."],
    countries: ["Атлас стран", "Столицы, валюты, языки и соседние страны на карте мира."],
    places: ["Путеводитель", "@ — что посмотреть, когда лучше ехать и сколько денег взять на день."],
    country: ["Справочник путешественника", "@ — столица, валюта, языки, соседние страны и положение на карте."],
    budget: ["Калькулятор бюджета поездки", "Рассчитайте расходы на каждый день, перелёт и дополнительные траты для всей группы."],
    map: ["Карта мира", "Найдите страну на карте и посмотрите, куда можно поехать рядом."],
    about: ["О проекте Voya", "Как Voya оценивает стоимость путешествия и где сохраняются ваши маршруты."],
  },
  ky: {
    home: ["Саякатты пландоо жана жол көрсөткүчтөр", "Багыттарды салыштырып, көрө турган жерлерди тандаңыз жана топтун чыгымын эсептеңиз."],
    destinations: ["Кайда барса болот", "Тоодо, шаарда жана деңиз жээгинде эс алуунун күнүмдүк чыгымдарын салыштырыңыз."],
    countries: ["Өлкөлөрдүн атласы", "Борбор шаарлар, акча бирдиктери, тилдер жана коңшу өлкөлөр."],
    places: ["Жол көрсөткүч", "@ — эмнени көрүүгө болот, качан баруу ыңгайлуу жана күнүнө канча акча керек."],
    country: ["Өлкө тууралуу маалымат", "@ — борбору, акча бирдиги, тилдери жана картадагы орду."],
    budget: ["Саякаттын чыгымын эсептөө", "Топтун күнүмдүк чыгымын, учак билеттерин жана кошумча чыгымдарды эсептеңиз."],
    map: ["Дүйнө картасы", "Картадан өлкөнү жана ага жакын жайгашкан жерлерди табыңыз."],
    about: ["Voya жөнүндө", "Voya саякаттын чыгымын кантип эсептейт жана маршруттар кайда сакталат."],
  },
};

export function metadata(path, lang, name, fallback) {
  const [, section, id, extra] = path.split("/");
  const key = id && section === "countries" ? "country" : section || "home";
  const table = copy[lang] || copy.en;
  const detail = key === "places" || key === "country";
  const valid = Object.hasOwn(table,key) && !extra && (detail ? id && name : !id);
  if (!valid) return { title: (fallback || "404") + " · Voya", description: "", robots: "noindex" };
  const [label, summary] = table[key];
  return {
    title: (detail ? name + " — " : "") + label + (key === "about" ? "" : " · Voya"),
    description: summary.replace("@", name),
    canonical: origin + path,
    robots: "index,follow",
  };
}
