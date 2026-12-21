import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

function Footer() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  return (
    <footer className="colophon">
      {pathname === "/" && (
        <a href="#root" className="landscape-type" aria-label={t("nav.top")}>
          <svg aria-hidden="true" viewBox="0 0 1000 210">
            <defs>
              <clipPath id="voya-cut">
                <path d="M0 4H79L137 143 194 4H261L169 206H91Z"/>
                <path fillRule="evenodd" clipRule="evenodd" d="M377 0C207 0 207 210 377 210S547 0 377 0M377 48C451 48 451 162 377 162S303 48 377 48"/>
                <path d="M483 4H565L626 88 686 4H762L658 137V206H588V137Z"/>
                <path clipRule="evenodd" d="M718 206L814 4H902L1000 206H921L908 173H799L785 206ZM818 129H890L854 48Z"/>
              </clipPath>
            </defs>
            <g clipPath="url(#voya-cut)">
              <rect width="1000" height="210" fill="currentColor" />
              <image href="/post19.webp" width="1000" height="350" y="-70" preserveAspectRatio="xMidYMid slice" />
            </g>
          </svg>
        </a>
      )}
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
