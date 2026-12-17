import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useCurrency } from "../context/CurrencyContext";

function Navbar() {
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const { currency, setCurrency } = useCurrency();
  const navigate = useNavigate();

  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinkClass = ({ isActive }) =>
    `text-xs uppercase tracking-[0.14em] font-medium transition-colors py-1 border-b-2 ${
      isActive
        ? "text-stone-900 border-stone-900"
        : "text-stone-500 border-transparent hover:text-stone-900"
    }`;

  function handleSearchJump() {
    setMobileMenuOpen(false);
    navigate("/?focus=search#catalog");
  }

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-stone-200">
      {/* Top Editorial Announcement Strip */}
      {showAnnouncement && (
        <div className="bg-[#0D0D0D] text-stone-200 border-b border-stone-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-9 py-1.5 flex items-center justify-between gap-4 text-[0.6875rem] tracking-[0.16em] uppercase">
            <p className="truncate">
              ISLAND-WIDE DELIVERY &middot; FREE SHIPPING OVER $50 &middot; COD &amp; CARD ACCEPTED
            </p>
            <div className="flex items-center gap-4 shrink-0">
              <span className="hidden md:inline text-stone-400">
                COLLECTION 01 &mdash; CURATED ESSENTIALS
              </span>
              <button
                type="button"
                onClick={() => setShowAnnouncement(false)}
                aria-label="Dismiss announcement"
                className="text-stone-400 hover:text-white cursor-pointer px-1 leading-none"
              >
                ✕
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Navigation Row */}
      <nav aria-label="Primary" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="min-h-16 py-2 flex items-center justify-between gap-4">
          {/* Left: Brand Mark + Desktop Links */}
          <div className="flex items-center gap-8">
            <Link
              to="/"
              className="flex items-center gap-2.5 text-stone-900 hover:opacity-80 transition-opacity shrink-0"
            >
              <span
                aria-hidden="true"
                className="w-6 h-6 border border-stone-900 flex items-center justify-center text-[0.625rem] font-bold tracking-tighter"
              >
                SL
              </span>
              <span className="text-sm sm:text-base font-semibold tracking-[0.24em] uppercase">
                SHOPLK
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-6">
              <NavLink to="/" end className={navLinkClass}>
                Shop
              </NavLink>
              <Link
                to="/?sort=rating#catalog"
                className="text-xs uppercase tracking-[0.14em] font-medium text-stone-500 hover:text-stone-900 transition-colors py-1"
              >
                Top Rated
              </Link>
              {user && (
                <NavLink to="/orders" className={navLinkClass}>
                  Orders
                </NavLink>
              )}
            </div>
          </div>

          {/* Right: Search, Currency Toggle, Account, Bag */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Quick Search Button */}
            <button
              type="button"
              onClick={handleSearchJump}
              aria-label="Search products"
              className="hidden sm:inline-flex items-center gap-2 border border-stone-300 hover:border-stone-900 px-3 py-1.5 text-xs text-stone-600 hover:text-stone-900 transition-colors cursor-pointer"
            >
              <svg
                aria-hidden="true"
                className="w-3.5 h-3.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <circle cx="11" cy="11" r="7" />
                <path strokeLinecap="round" d="m20 20-3.5-3.5" />
              </svg>
              <span className="tracking-wide">Search</span>
            </button>

            {/* USD / LKR Currency Toggle */}
            <div
              role="group"
              aria-label="Display currency"
              className="inline-flex border border-stone-300 text-[0.6875rem] font-semibold tracking-[0.08em] uppercase overflow-hidden"
            >
              <button
                type="button"
                aria-pressed={currency === "USD"}
                onClick={() => setCurrency("USD")}
                className={`px-2.5 py-1.5 cursor-pointer transition-colors ${
                  currency === "USD"
                    ? "bg-stone-900 text-white"
                    : "bg-white text-stone-600 hover:text-stone-900"
                }`}
              >
                USD $
              </button>
              <button
                type="button"
                aria-pressed={currency === "LKR"}
                onClick={() => setCurrency("LKR")}
                className={`px-2.5 py-1.5 cursor-pointer transition-colors border-l border-stone-300 ${
                  currency === "LKR"
                    ? "bg-stone-900 text-white"
                    : "bg-white text-stone-600 hover:text-stone-900"
                }`}
              >
                LKR Rs.
              </button>
            </div>

            {/* Desktop Auth Actions */}
            {user ? (
              <div className="hidden md:flex items-center gap-2.5 pl-1">
                <span className="text-xs text-stone-500">
                  Hi, <strong className="text-stone-800 font-medium">{user.username || user.name}</strong>
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className="text-[0.6875rem] uppercase tracking-[0.12em] font-medium border border-stone-300 hover:border-stone-900 px-2.5 py-1.5 text-stone-700 hover:text-stone-900 cursor-pointer transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link
                  to="/login"
                  aria-label="Account login"
                  className="text-xs uppercase tracking-[0.12em] font-medium text-stone-600 hover:text-stone-900 px-2 py-1.5"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="text-[0.6875rem] uppercase tracking-[0.12em] font-semibold bg-stone-900 hover:bg-stone-800 text-white px-3 py-1.5 transition-colors"
                >
                  Register
                </Link>
              </div>
            )}

            {/* Bag Button */}
            <Link
              to="/cart"
              className="inline-flex items-center gap-2 border border-stone-900 bg-white hover:bg-stone-900 text-stone-900 hover:text-white px-3 py-1.5 text-xs uppercase tracking-[0.12em] font-semibold transition-colors"
            >
              <svg
                aria-hidden="true"
                className="w-3.5 h-3.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 7h12l-1 13H7L6 7Zm3 0V5a3 3 0 0 1 6 0v2"
                />
              </svg>
              <span>Bag</span>
              <span className="bg-stone-900 text-white text-[0.6875rem] px-1.5 py-0.5 leading-none">
                {totalItems}
              </span>
            </Link>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-menu"
              aria-label="Toggle navigation menu"
              className="md:hidden border border-stone-300 p-1.5 text-stone-700 hover:text-stone-900 cursor-pointer"
            >
              <svg
                aria-hidden="true"
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
                ) : (
                  <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div
            id="mobile-nav-menu"
            className="md:hidden border-t border-stone-200 py-4 flex flex-col gap-3 text-xs uppercase tracking-[0.14em] font-medium"
          >
            <NavLink
              to="/"
              end
              onClick={() => setMobileMenuOpen(false)}
              className={navLinkClass}
            >
              Shop All
            </NavLink>
            <Link
              to="/?sort=rating#catalog"
              onClick={() => setMobileMenuOpen(false)}
              className="text-stone-600 hover:text-stone-900 py-1"
            >
              Top Rated
            </Link>
            <button
              type="button"
              onClick={handleSearchJump}
              className="text-left text-stone-600 hover:text-stone-900 py-1 uppercase tracking-[0.14em] cursor-pointer"
            >
              Search Products
            </button>
            {user && (
              <NavLink
                to="/orders"
                onClick={() => setMobileMenuOpen(false)}
                className={navLinkClass}
              >
                My Orders
              </NavLink>
            )}
            <div className="pt-2 border-t border-stone-200 flex items-center justify-between">
              {user ? (
                <>
                  <span className="normal-case tracking-normal text-stone-600">
                    Signed in as <strong className="text-stone-900">{user.username || user.name}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="border border-stone-300 px-3 py-1.5 text-stone-800 cursor-pointer"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <div className="flex gap-3 w-full">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 text-center border border-stone-300 py-2 text-stone-800"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 text-center bg-stone-900 text-white py-2"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}

export default Navbar;
