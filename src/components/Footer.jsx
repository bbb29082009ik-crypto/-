import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="colophon">
      <div className="imprint">
        <span>© 2026 voya.</span>
        {["about", "privacy", "terms"].map(key => (
          <Link key={key} to={"/" + key}>{t("nav." + key)}</Link>
        ))}
        <a href="#root" aria-label={t("nav.top")}>↑</a>
      </div>
    </footer>
  );
}
export default Footer;
