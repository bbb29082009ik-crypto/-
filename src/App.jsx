import { Component, lazy, Suspense, useLayoutEffect } from "react";
import {
  Route,
  Routes,
  useLocation,
  useNavigationType,
} from "react-router-dom";
import { useTranslation } from "react-i18next";
import { metadata } from "./lib/metadata";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
const PlaceDetails = lazy(() => import("./pages/PlaceDetails"));
const Favorites = lazy(() => import("./pages/Favorites"));
const Account = lazy(() => import("./pages/Account"));
const Notes = lazy(() => import("./pages/Notes"));
const About = lazy(() => import("./pages/About"));
import NotFound from "./pages/NotFound";

const Atlas = lazy(() => import("./travel/Atlas"));
const WorldMap = lazy(() => import("./travel/WorldMap"));
const Budget = lazy(() => import("./travel/Budget"));
const Planner = lazy(() => import("./travel/Planner"));

const positions = new Map();
if ("scrollRestoration" in window.history)
  window.history.scrollRestoration = "manual";

function PageHead() {
  const { pathname } = useLocation();
  const { t, i18n } = useTranslation();
  useLayoutEffect(() => {
    const path = pathname.replace(/\/$/, "") || "/";
    const section = path.slice(1);
    const fallback = ["account", "planner", "favorites", "privacy", "terms"].includes(section) ? t("nav." + section) : "404";
    const name = document.querySelector("main h1[data-guide]")?.dataset.guide;
    const page = metadata(path, i18n.language, name, fallback);
    document.title = page.title;
    for (const key of ["description", "robots"]) {
      const tag = document.querySelector('meta[name="'+key+'"]') || document.createElement("meta");
      tag.name = key;
      tag.content = page[key];
      if (!tag.isConnected) document.head.append(tag);
    }
    const link = document.querySelector('link[rel="canonical"]') || document.createElement("link");
    if (page.canonical) {
      link.rel = "canonical";
      link.href = page.canonical;
      if (!link.isConnected) document.head.append(link);
    } else link.remove();
  }, [pathname, t, i18n.language]);
  return null;
}

function ScrollManager() {
  const action = useNavigationType();
  const { key, pathname, hash } = useLocation();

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

class PageBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    const { t } = this.props;
    return (
      <main className="place-state" role="alert">
        <section className="place-state-card">
          <h1>{t("common.error")}</h1>
          <button className="place-button" onClick={() => window.location.reload()}>
            {t("common.retry")}
          </button>
          <a href="/" className="place-button">{t("nav.home")}</a>
        </section>
      </main>
    );
  }
}

function App() {
  const { pathname } = useLocation();
  const { t } = useTranslation();
  return (
    <>
      <Header />
      <ScrollManager />
      <PageBoundary key={pathname} t={t}>
      <Suspense
        fallback={
          <div className="page-placeholder" role="status" aria-label={t("common.loading")}>
            <i /><i /><i />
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
          <Route path="/account" element={<Account />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/about" element={<About />} />
          <Route path="/privacy" element={<Notes kind="privacy" />} />
          <Route path="/terms" element={<Notes kind="terms" />} />
          <Route path="/404" element={<NotFound />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <PageHead />
      </Suspense>
      </PageBoundary>
      <Footer />
    </>
  );
}

export default App;
