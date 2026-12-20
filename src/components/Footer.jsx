import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="landing-end">
      <span>© 2026 voya.</span>
      <Link to="/about">{t("nav.about")}</Link>
      <a href="#root" aria-label={t("nav.top")}>
        ↑
      </a>
    </footer>
  );
}

export default Footer;
