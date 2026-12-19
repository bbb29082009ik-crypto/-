import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="footer">
      <div className="footer-brand">voya.</div>
      <p className="footer-tagline">{t("footer.tagline")}</p>
      <nav className="footer-links" aria-label="Footer">
        <Link to="/">{t("nav.home")}</Link>
        <a href="/#destinations">{t("nav.destinations")}</a>
        <Link to="/favorites">{t("nav.favorites")}</Link>
        <Link to="/about">{t("nav.about")}</Link>
      </nav>
      <span className="footer-rights">{t("footer.rights")}</span>
    </footer>
  );
}

export default Footer;