import { Link, useNavigate } from "react-router-dom";
import "../styles/Header.css";
import React, { useEffect, useRef, useState } from "react";
import { useAuthStore } from "../store/authstore";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [query, setQuery] = useState<string>("");

  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  const logout = useAuthStore((state) => state.logout);

  const closeMenu = (): void => {
    setMenuOpen(false);
  };

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    if (searchOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [searchOpen]);

  useEffect(() => {
    const trimmedQuery = query.trim();

    if (!searchOpen || !trimmedQuery) return;

    const debounceTimer = window.setTimeout(() => {
      navigate(
        `/productPage?search=${encodeURIComponent(trimmedQuery)}`
      );
      setSearchOpen(false);
    }, 500);

    return () => {
      window.clearTimeout(debounceTimer);
    };
  }, [query, searchOpen, navigate]);

  const handleSearch = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();

    const trimmedQuery = query.trim();

    if (!trimmedQuery) return;

    navigate(
      `/productPage?search=${encodeURIComponent(trimmedQuery)}`
    );

    setSearchOpen(false);
  };

  const closeSearch = (): void => {
    setQuery("");
    setSearchOpen(false);
  };

  const handleLogout = (): void => {
    logout();
    closeMenu();
    navigate("/", { replace: true });
  };

  return (
    <header className="main-header">
      <div className="top-bar">
        <div className="top-left">
          <a href="tel:+919413400401">
            <i className="bi bi-telephone"></i> +919413400401
          </a>
        </div>

        <div className="top-right">
          <i className="bi bi-geo-alt"></i>
          <span>
            Nagauri Sringar Private Limited, Ground Floor, Ashirwad Sadan, Near
            Spice Hotel, Nagaur
          </span>
        </div>
      </div>

      <nav className="navbar">
        <Link to="/" className="brand-logo" onClick={closeMenu}>
          <img src="/logo.png" alt="Nagauri Sringar" />
        </Link>

        <div
          className={`menu-backdrop ${menuOpen ? "active" : ""}`}
          onClick={closeMenu}
        ></div>

        <div className={`nav-links ${menuOpen ? "active" : ""}`}>
          <div className="drawer-header">
            <img src="/logo.png" alt="Nagauri Sringar" />

            <button
              type="button"
              className="drawer-close"
              aria-label="Close menu"
              onClick={closeMenu}
            >
              <i className="bi bi-x-lg"></i>
            </button>
          </div>

          <Link to="/men" onClick={closeMenu}>Men</Link>
          <Link to="/women" onClick={closeMenu}>Women</Link>
          <Link to="/collection" onClick={closeMenu}>Collection</Link>
          <Link to="/one-gram" onClick={closeMenu}>1 Gram Jewellery</Link>

          {isAuthenticated && (
            <>
              <Link to="/wishlist" className="mobile-only" onClick={closeMenu}>
                Wishlist
              </Link>

              <Link to="/cart" className="mobile-only" onClick={closeMenu}>
                Cart
              </Link>

              <Link
                to="/notification"
                className="mobile-only"
                onClick={closeMenu}
              >
                Notifications
              </Link>

              <Link to="/profile" className="mobile-only" onClick={closeMenu}>
                Profile
              </Link>

              <button
                type="button"
                className="mobile-only"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          )}

          {!isAuthenticated && (
            <Link to="/login" className="mobile-only" onClick={closeMenu}>
              Login / Register
            </Link>
          )}
        </div>

        <div className="nav-actions">
          <button
            type="button"
            className="search-toggle"
            aria-label="Open search"
            onClick={() => setSearchOpen(true)}
          >
            <i className="bi bi-search"></i>
          </button>

          <form
            className={`search-box ${searchOpen ? "open" : ""}`}
            onSubmit={handleSearch}
          >
            <button type="submit" aria-label="Search">
              <i className="bi bi-search"></i>
            </button>

            <input
              ref={inputRef}
              type="search"
              placeholder="Search products..."
              value={query}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setQuery(e.target.value)
              }
            />

            <button
              type="button"
              className="search-close"
              aria-label="Close search"
              onClick={closeSearch}
            >
              <i className="bi bi-x-lg"></i>
            </button>
          </form>

          {isAuthenticated ? (
            <>
              <Link to="/notification" className="icon-btn notification-icon" aria-label="Notifications">
                <i className="bi bi-bell"></i>
              </Link>

              <Link to="/wishlist" className="icon-btn wishlist-icon" aria-label="Wishlist">
                <i className="bi bi-heart"></i>
              </Link>

              <Link to="/cart" className="icon-btn cart-icon" aria-label="Cart">
                <i className="bi bi-cart3"></i>
              </Link>

              <Link to="/profile" className="icon-btn user-icon" aria-label="Profile">
                <i className="bi bi-person"></i>
              </Link>
            </>
          ) : (
            <Link to="/login" className="icon-btn user-icon" aria-label="Login">
              <i className="bi bi-person"></i>
            </Link>
          )}
        </div>

        <button
          type="button"
          className="menu-toggle"
          aria-label="Toggle navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <i className="bi bi-list"></i>
        </button>
      </nav>
    </header>
  );
}
