import { useState, useEffect, useRef } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  Heart,
  Menu,
  Moon,
  Sun,
  X,
  House,
  Globe2,
  CalendarDays,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { useTheme } from "../context/ThemeContext";

function Header() {
  const location = useLocation();
  const [openedAt, setOpenedAt] = useState(null);
  const menuOpen = openedAt === location.key;
  const { t, i18n } = useTranslation();
  const { resolvedTheme, toggleTheme } = useTheme();

  const trigger = useRef(null);
  const panel = useRef(null);
  const closeMenu = () => setOpenedAt(null);

  useEffect(() => {
    if (!menuOpen) return;
    const links = [...panel.current.querySelectorAll("a, select, button")].filter(el => el.getClientRects().length);
    links[0]?.focus({preventScroll:true});
    const dismiss = (event) => {
      if (
        event.key === "Escape" ||
        (event.type === "pointerdown" && !event.target.closest(".header"))
      ) {
        setOpenedAt(null);
        if (event.key === "Escape") trigger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", dismiss);
    };
  }, [menuOpen]);

  return (
    <>
      <header className="header">
        <Link to="/" className="logo" onClick={closeMenu}>
          <svg
            aria-hidden="true"
            width="34"
            height="34"
            viewBox="0 0 36 36"
            fill="currentColor"
          >
            <path d="M1 7 12 10 18 23 23 14 35 3 19 34 15 34Z" />
            <path d="M15 8 30 2 19 16Z" />
          </svg>
          <span>
            voya<span className="logo-dot">.</span>
          </span>
        </Link>

        <nav className="primary-nav" aria-label={t("nav.main")}>
          <NavLink to="/destinations" onClick={closeMenu}>
            {t("nav.destinations")}
          </NavLink>
          <NavLink to="/countries" onClick={closeMenu}>
            {t("nav.countries")}
          </NavLink>
          <NavLink to="/planner" onClick={closeMenu}>
            {t("nav.planner")}
          </NavLink>
        </nav>
        <nav
          ref={panel}
          id="site-nav"
          className={menuOpen ? "nav nav-open" : "nav"}
          aria-label={t("nav.main")}
        >
          <NavLink
            className="compact-only"
            to="/destinations"
            onClick={closeMenu}
          >
            {t("nav.destinations")}
          </NavLink>
          <NavLink
            className="secondary-country"
            to="/countries"
            onClick={closeMenu}
          >
            {t("nav.countries")}
          </NavLink>
          <NavLink to="/map" onClick={closeMenu}>
            {t("nav.map")}
          </NavLink>
          <NavLink className="compact-only" to="/planner" onClick={closeMenu}>
            {t("nav.planner")}
          </NavLink>
          <NavLink to="/budget" onClick={closeMenu}>
            {t("nav.budget")}
          </NavLink>
          <NavLink
            className="mobile-favorites"
            to="/favorites"
            onClick={closeMenu}
          >
            {t("nav.favorites")}
          </NavLink>
          <NavLink to="/account" onClick={closeMenu}>{t("nav.account")}</NavLink>
          <NavLink to="/about" onClick={closeMenu}>
            {t("nav.about")}
          </NavLink>
          <div className="preferences">
            <label>
              {t("lang.label")}{" "}
              <select
                value={i18n.language}
                onChange={(event) => i18n.changeLanguage(event.target.value)}
                aria-label={t("lang.label")}
              >
                <option value="en">EN</option>
                <option value="ru">RU</option>
                <option value="ky">KY</option>
              </select>
            </label>

            <button
              type="button"
              className="icon-button"
              onClick={toggleTheme}
              aria-label={t("theme.toggle")}
            >
              {resolvedTheme === "dark" ? (
                <Sun size={18} />
              ) : (
                <Moon size={18} />
              )}
            </button>
          </div>
        </nav>
        <div className="header-actions">
          <Link
            to="/favorites"
            className="header-button"
            title={t("journal.title")}
            aria-label={t("nav.favorites")}
            onClick={closeMenu}
          >
            <Heart size={19} />
          </Link>
        </div>

        <button
          type="button"
          ref={trigger}
          className="menu-button"
          onKeyDown={event => {
            if (menuOpen && event.key === "Tab" && !event.shiftKey) closeMenu();
          }}
          aria-controls="site-nav"
          aria-expanded={menuOpen}
          onClick={() => setOpenedAt(menuOpen ? null : location.key)}
          aria-label={menuOpen ? t("nav.close") : t("nav.menu")}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </header>
      <nav className="phone-tabs" aria-label={t("nav.mobile")}>
        {[
          ["/", House, "nav.home"],
          ["/destinations", Globe2, "common.search"],
          ["/favorites", Heart, "tabs.saved"],
          ["/planner", CalendarDays, "tabs.plan"],
        ].map(([path, Icon, label]) => (
          <NavLink key={path} end to={path} onClick={closeMenu}>
            <Icon size={22} strokeWidth={1.9} />
            {t(label)}
          </NavLink>
        ))}
      </nav>
    </>
  );
}

export default Header;
