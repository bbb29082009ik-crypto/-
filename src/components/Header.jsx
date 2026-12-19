import { useState, useEffect } from "react";
import { Link, NavLink } from "react-router-dom";
import { Compass, Heart, Menu, Moon, Sun, X, House, Map, CalendarDays, Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useTheme } from "../context/ThemeContext";

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { t, i18n } = useTranslation();
  const { resolvedTheme, toggleTheme } = useTheme();

  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    if (!menuOpen) return;
    const dismiss = (event) => {
      if (event.key === "Escape" || (event.type === "pointerdown" && !event.target.closest(".header"))) {
        setMenuOpen(false);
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
        <Compass size={26} />
        <span>
          voya<span className="logo-dot">.</span>
        </span>
      </Link>

      <nav
        id="site-nav"
        className={menuOpen ? "nav nav-open" : "nav"}
        aria-label={t("nav.main")}
      >
        <NavLink to="/" end onClick={closeMenu}>
          {t("nav.home")}
        </NavLink>
        <NavLink to="/destinations" onClick={closeMenu}>
          {t("nav.destinations")}
        </NavLink>
        <NavLink to="/countries" onClick={closeMenu}>
          {t("nav.countries")}
        </NavLink>
        <NavLink to="/map" onClick={closeMenu}>
          {t("nav.map")}
        </NavLink>
        <NavLink to="/planner" onClick={closeMenu}>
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
        <NavLink to="/about" onClick={closeMenu}>
          {t("nav.about")}
        </NavLink>
      </nav>

      <div className="header-actions">
        <select
          value={i18n.language}
          onChange={(event) => i18n.changeLanguage(event.target.value)}
          aria-label={t("lang.label")}
        >
          <option value="en">EN</option>
          <option value="ru">RU</option>
          <option value="ky">KY</option>
        </select>

        <button
          type="button"
          className="icon-button"
          onClick={toggleTheme}
          aria-label={t("theme.toggle")}
        >
          {resolvedTheme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <Link
          to="/favorites"
          className="header-button"
          aria-label={t("nav.favorites")}
          onClick={closeMenu}
        >
          <Heart size={16} />
          {t("nav.favorites")}
        </Link>
      </div>

      <button
        type="button"
        className="menu-button"
        aria-controls="site-nav"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((value) => !value)}
        aria-label={menuOpen ? t("nav.close") : t("nav.menu")}
      >
        {menuOpen ? <X /> : <Menu />}
      </button>
    </header>
    <nav className="phone-tabs" aria-label={t("nav.mobile")}>
      {[
        ["/", House, "nav.home"],
        ["/destinations", Search, "common.search"],
        ["/map", Map, "nav.map"],
        ["/planner", CalendarDays, "tabs.plan"],
        ["/favorites", Heart, "tabs.saved"]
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
