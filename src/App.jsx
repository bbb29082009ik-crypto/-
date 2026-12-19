import { lazy, Suspense, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import PlaceDetails from "./pages/PlaceDetails";
import Favorites from "./pages/Favorites";
import About from "./pages/About";
import NotFound from "./pages/NotFound";

const Atlas = lazy(() => import("./travel/Atlas"));
const WorldMap = lazy(() => import("./travel/WorldMap"));
const Budget = lazy(() => import("./travel/Budget"));
const Planner = lazy(() => import("./travel/Planner"));

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const element = document.getElementById(hash.slice(1));
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }

    window.scrollTo(0, 0);
  }, [pathname, hash]);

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
