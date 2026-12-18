import { useState, useActionState } from "react";
import { Link, useNavigate, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { getPendingCartItem } from "../utils/pendingCart";
import AuthLayout from "../components/AuthLayout";

function Register() {
  const { register } = useAuth();
  const { consumePendingItem } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);

  const pendingTitle =
    location.state?.pendingProductTitle || getPendingCartItem()?.product?.title || "";
  const from = location.state?.from || (pendingTitle ? "/cart" : "/");

  async function registerAction(prevState, formData) {
    const username = String(formData.get("username") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");

    const errors = {};
    if (username.length < 3) {
      errors.username = "Username must be at least 3 characters";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = "Please enter a valid email address";
    }
    if (password.length < 6) {
      errors.password = "Password must be at least 6 characters";
    }

    if (Object.keys(errors).length > 0) {
      return { errors, username, email, formError: "" };
    }

    try {
      await register(username, email, password);
      const addedPending = consumePendingItem();
      navigate(addedPending ? "/cart" : from, { replace: true });
      return { errors: {}, username: "", email: "", formError: "" };
    } catch (err) {
      return {
        errors: err.errors || {},
        username,
        email,
        formError: err.message || "Registration failed. Please try again.",
      };
    }
  }

  const [state, formAction, isPending] = useActionState(registerAction, {
    errors: {},
    username: "",
    email: "",
    formError: "",
  });

  return (
    <AuthLayout
      badge="New Member"
      heading={
        <>
          Curated luxury,
          <br />
          <span className="text-amber-300">delivered to you.</span>
        </>
      }
      subheading="Create your free ShopLK account to review products, track orders, and check out in seconds."
      title="Create your account"
      subtitle="Join ShopLK today — it takes less than a minute."
      footer={
        <p className="text-sm text-gray-600">
          Already have an account?{" "}
          <Link
            to="/login"
            state={{ from, pendingProductTitle: pendingTitle }}
            className="text-indigo-600 hover:text-indigo-700 hover:underline font-semibold"
          >
            Sign in
          </Link>
        </p>
      }
    >
      {pendingTitle && !state.formError && (
        <div className="mb-4 text-xs sm:text-sm text-indigo-800 bg-indigo-50 border border-indigo-200 rounded-xl px-4 py-2.5">
          🛍️ Create a free account to add{" "}
          <span className="font-semibold">&quot;{pendingTitle}&quot;</span> to your cart.
        </div>
      )}

      {state.formError && (
        <p
          role="alert"
          className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5"
        >
          ⚠️ {state.formError}
        </p>
      )}

      <form action={formAction} className="flex flex-col gap-4">
        <div>
          <label
            htmlFor="register-username"
            className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1.5"
          >
            Username
          </label>
          <div className="relative">
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400 pointer-events-none"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                <circle cx="12" cy="8" r="4" />
                <path strokeLinecap="round" d="M5 20a7 7 0 0114 0" />
              </svg>
            </span>
            <input
              id="register-username"
              name="username"
              type="text"
              defaultValue={state.username}
              autoFocus
              autoComplete="username"
              spellCheck={false}
              autoCapitalize="none"
              autoCorrect="off"
              enterKeyHint="next"
              required
              placeholder="Choose a username"
              className="w-full bg-gray-50 focus:bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
            />
          </div>
          {state.errors.username && (
            <p className="text-red-500 text-xs mt-1">{state.errors.username}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1.5"
          >
            Email Address
          </label>
          <div className="relative">
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400 pointer-events-none"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </span>
            <input
              id="register-email"
              name="email"
              type="email"
              defaultValue={state.email}
              autoComplete="email"
              spellCheck={false}
              enterKeyHint="next"
              required
              placeholder="you@example.com"
              className="w-full bg-gray-50 focus:bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
            />
          </div>
          {state.errors.email && (
            <p className="text-red-500 text-xs mt-1">{state.errors.email}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-password"
            className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1.5"
          >
            Password
          </label>
          <div className="relative">
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400 pointer-events-none"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                <rect x="4" y="11" width="16" height="9" rx="2" />
                <path strokeLinecap="round" d="M8 11V7a4 4 0 118 0v4" />
              </svg>
            </span>
            <input
              id="register-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              minLength={6}
              enterKeyHint="done"
              required
              placeholder="At least 6 characters"
              className="w-full bg-gray-50 focus:bg-white border border-gray-200 rounded-xl pl-10 pr-11 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute inset-y-0 right-0 px-3.5 flex items-center text-gray-400 hover:text-gray-700 cursor-pointer"
            >
              {showPassword ? (
                <svg aria-hidden="true" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.58 10.58a2 2 0 002.83 2.83M9.88 4.24A9.77 9.77 0 0112 4c5 0 9.27 3.11 11 7.5a11.8 11.8 0 01-2.29 3.67M6.53 6.53A11.78 11.78 0 001 11.5C2.73 15.89 7 19 12 19a9.77 9.77 0 004.39-1.03" />
                </svg>
              ) : (
                <svg aria-hidden="true" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
          {state.errors.password && (
            <p className="text-red-500 text-xs mt-1">{state.errors.password}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="mt-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white py-3 rounded-xl font-semibold text-sm shadow-md shadow-indigo-600/25 cursor-pointer transition-colors"
        >
          {isPending ? "Creating account..." : "Create Account →"}
        </button>
      </form>
    </AuthLayout>
  );
}

export default Register;
