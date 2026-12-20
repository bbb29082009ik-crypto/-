import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

function Footer() {
  const { t } = useTranslation();

  const { pathname } = useLocation();

  if (pathname === "/") {
    return (
      <footer className="landing-end">
        <span>© 2026 voya.</span>
        <Link to="/about">{t("nav.about")}</Link>
        <a href="#top" aria-label={t("nav.home")}>
          ↑
        </a>
      </footer>
    );
  }

  return (
    <footer className="footer">
      <div className="footer-brand">voya.</div>
      <p className="footer-tagline">{t("footer.tagline")}</p>
      <nav className="footer-links" aria-label="Footer">
        <Link to="/">{t("nav.home")}</Link>
        <Link to="/destinations">{t("nav.destinations")}</Link>
        <Link to="/countries">{t("nav.countries")}</Link>
        <Link to="/map">{t("nav.map")}</Link>
        <Link to="/planner">{t("nav.planner")}</Link>
        <Link to="/budget">{t("nav.budget")}</Link>
        <Link to="/favorites">{t("nav.favorites")}</Link>
        <Link to="/about">{t("nav.about")}</Link>
      </nav>
      <span className="footer-rights">{t("footer.rights")}</span>
    </footer>
  );
}

export default Footer;
