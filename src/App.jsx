import { lazy, Suspense, useLayoutEffect } from "react";
import {
  Route,
  Routes,
  useLocation,
  useNavigationType,
} from "react-router-dom";
import { useTranslation } from "react-i18next";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
const PlaceDetails = lazy(() => import("./pages/PlaceDetails"));
const Favorites = lazy(() => import("./pages/Favorites"));
const About = lazy(() => import("./pages/About"));
import NotFound from "./pages/NotFound";

const Atlas = lazy(() => import("./travel/Atlas"));
const WorldMap = lazy(() => import("./travel/WorldMap"));
const Budget = lazy(() => import("./travel/Budget"));
const Planner = lazy(() => import("./travel/Planner"));

const positions = new Map();
if ("scrollRestoration" in window.history)
  window.history.scrollRestoration = "manual";

function ScrollManager() {
  const action = useNavigationType();
  const { t } = useTranslation();
  const { key, pathname, hash } = useLocation();

  useLayoutEffect(() => {
    const section = pathname.split("/")[1];
    const labels = {
      places: "destinations",
      destinations: "destinations",
      countries: "countries",
      favorites: "favorites",
      planner: "planner",
      budget: "budget",
      map: "map",
      about: "about",
    };
    const label = section
      ? labels[section]
        ? t("nav." + labels[section])
        : "404"
      : t("cover.title");
    document.title = label + " · Voya";
  }, [pathname, t]);

  useLayoutEffect(() => {
    if (hash) {
      const element = document.getElementById(hash.slice(1));
      if (element) {
        element.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "instant"
            : "smooth",
        });
        return;
      }
    }

    const top =
      action === "POP"
        ? positions.get(key)
        : action === "REPLACE"
          ? window.scrollY
          : 0;
    window.scrollTo({ top: top || 0, behavior: "instant" });
    return () => {
      positions.set(key, window.scrollY);
      if (positions.size > 50) positions.delete(positions.keys().next().value);
    };
  }, [pathname, hash, key, action]);

  return null;
}

function App() {
  return (
    <>
      <Header />
      <ScrollManager />
      <Suspense
        fallback={
          <div className="place-loading">
            <span className="place-spinner" />
          </div>
        }
      >
        <Routes>
          <Route
            path="/destinations"
            element={<Home key="catalog" catalog />}
          />
          <Route path="/countries/:code?" element={<Atlas />} />
          <Route path="/map" element={<WorldMap />} />
          <Route path="/budget" element={<Budget />} />
          <Route path="/planner" element={<Planner />} />
          <Route path="/" element={<Home />} />
          <Route path="/places/:id" element={<PlaceDetails />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/about" element={<About />} />
          <Route path="/404" element={<NotFound />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <Footer />
    </>
  );
}

export default App;
