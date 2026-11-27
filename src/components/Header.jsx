import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import "../styles/Header.css";
import { applyTheme, getInitialTheme } from "../utils/theme";

import {
  Calculator,
  Moon,
  Sun,
  ChevronDown,
  Grid2X2,
  FileText,
  ShieldCheck,
  QrCode,
  Sigma,
  Menu,
  X,
} from "lucide-react";

const categories = [
  { name: "Finance", icon: Grid2X2 },
  { name: "Business", icon: Calculator },
  { name: "Students", icon: FileText },
  { name: "Health", icon: ShieldCheck },
  { name: "QR & Daily Tools", icon: QrCode },
  { name: "Mathematics", icon: Sigma },
];

export default function Header() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const dark = theme === "dark";

  // keep <html class="dark"> + localStorage in sync
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // another Header instance / tab changed the theme
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === "calchub-theme" && (e.newValue === "dark" || e.newValue === "light")) {
        setTheme(e.newValue);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // close the mobile menu after navigating
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  // lock page scroll while the mobile menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  const navClass = ({ isActive }) => (isActive ? "nav-item nav-item-active" : "nav-item");

  return (
    <header className="main-header">
      <div className="header-inner">
        {/* LOGO */}
        <Link to="/" className="brand-logo">
          <span className="brand-icon">
            <Calculator size={25} />
          </span>
          <span>
            Calc<span>Hub</span>
          </span>
        </Link>

        {/* DESKTOP / TABLET NAVIGATION */}
        <nav className="header-navigation" aria-label="Main">
          <NavLink to="/tools" className={navClass}>
            Tools
          </NavLink>

          <div className="category-menu">
            <button type="button" className="nav-item category-trigger" aria-label="Explore categories">
              Categories
              <ChevronDown size={16} />
            </button>

            <div className="category-dropdown">
              <div className="dropdown-heading">Explore Categories</div>
              {categories.map(({ name, icon: Icon }) => (
                <Link
                  key={name}
                  to={`/tools?category=${encodeURIComponent(name)}`}
                  className="dropdown-link"
                >
                  <span className="dropdown-icon">
                    <Icon size={18} />
                  </span>
                  {name}
                </Link>
              ))}
            </div>
          </div>

          <NavLink to="/about" className={navClass}>
            About
          </NavLink>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            onClick={toggleTheme}
            className="theme-toggle"
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            title={dark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {dark ? <Sun size={21} /> : <Moon size={21} />}
          </button>

          <button
            type="button"
            className="menu-toggle"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* MOBILE MENU */}
      <div id="mobile-menu" className={menuOpen ? "mobile-menu mobile-menu-open" : "mobile-menu"}>
        <Link to="/tools" className="mobile-link">
          All Tools
        </Link>
        <Link to="/about" className="mobile-link">
          About
        </Link>
        <p className="mobile-label">Categories</p>
        <div className="mobile-cats">
          {categories.map(({ name, icon: Icon }) => (
            <Link key={name} to={`/tools?category=${encodeURIComponent(name)}`} className="mobile-cat">
              <Icon size={17} />
              {name}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}
