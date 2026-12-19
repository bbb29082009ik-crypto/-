import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { useTranslation } from "react-i18next";
import { emphasis } from "../lib/text";

function NotFound() {
  const { t } = useTranslation();

  return (
    <main className="place-page">
      <section className="place-state">
        <div className="place-state-card">
          <Compass size={34} />
          <span className="notfound-code">{t("notFound.code")}</span>
          <h1>{emphasis(t("notFound.title"))}</h1>
          <p>{t("notFound.text")}</p>
          <div className="place-state-actions">
            <Link to="/" className="place-button">{t("notFound.home")}</Link>
            <Link to="/#destinations" className="place-back place-back-inline">{t("notFound.explore")}</Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default NotFound;