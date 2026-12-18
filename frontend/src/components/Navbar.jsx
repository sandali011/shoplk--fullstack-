import { Link, NavLink } from "react-router";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

function Navbar() {
  const { user, logout } = useAuth();
  const { totalItems, dispatch } = useCart();

  const linkClass = ({ isActive }) =>
    isActive ? "text-indigo-600 font-semibold" : "text-gray-600 hover:text-indigo-600";

  function handleLogout() {
    logout();
    dispatch({ type: "CLEAR" });
  }

  return (
    <nav className="bg-white shadow sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
        <Link to="/" className="text-lg sm:text-xl font-bold text-indigo-600 whitespace-nowrap shrink-0">
          🛍️ ShopLK
        </Link>

        <div className="flex items-center gap-3 sm:gap-6 text-sm sm:text-base">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>

          <NavLink to="/cart" className={linkClass}>
            Cart
            {user && totalItems > 0 && (
              <span className="ml-1 bg-indigo-600 text-white text-xs rounded-full px-2 py-0.5">
                {totalItems}
              </span>
            )}
          </NavLink>

          {user && (
            <NavLink to="/orders" className={linkClass}>
              Orders
            </NavLink>
          )}

          {user ? (
            <div className="flex items-center gap-3">
              <span className="hidden sm:inline text-sm text-gray-500">
                Hi, {user.username || user.name}
              </span>
              <button
                onClick={handleLogout}
                className="text-sm bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded cursor-pointer"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <NavLink to="/login" className={linkClass}>
                Login
              </NavLink>
              <NavLink
                to="/register"
                className="text-sm bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg font-medium"
              >
                Register
              </NavLink>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
