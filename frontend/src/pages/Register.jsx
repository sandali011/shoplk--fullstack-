import { useActionState } from "react";
import { Link, useNavigate, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext";

function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from || "/";

  async function registerAction(prevState, formData) {
    const username = formData.get("username").trim();
    const email = formData.get("email").trim();
    const password = formData.get("password");
    const confirmPassword = formData.get("confirmPassword");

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
    if (password !== confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
    }

    if (Object.keys(errors).length > 0) {
      return { errors, username, email, formError: "" };
    }

    try {
      await register(username, email, password);
      navigate(from, { replace: true });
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
    <div className="max-w-sm mx-auto bg-white rounded-2xl shadow p-8 mt-10">
      <h1 className="text-2xl font-bold text-gray-800 mb-6 text-center">Create Account</h1>

      {state.formError && (
        <p className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-center">
          {state.formError}
        </p>
      )}

      <form action={formAction} className="flex flex-col gap-4">
        <div>
          <input
            name="username"
            defaultValue={state.username}
            autoFocus
            placeholder="Username"
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          {state.errors.username && (
            <p className="text-red-500 text-sm mt-1">{state.errors.username}</p>
          )}
        </div>

        <div>
          <input
            name="email"
            type="email"
            defaultValue={state.email}
            placeholder="Email address"
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          {state.errors.email && (
            <p className="text-red-500 text-sm mt-1">{state.errors.email}</p>
          )}
        </div>

        <div>
          <input
            name="password"
            type="password"
            placeholder="Password (min 6 characters)"
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          {state.errors.password && (
            <p className="text-red-500 text-sm mt-1">{state.errors.password}</p>
          )}
        </div>

        <div>
          <input
            name="confirmPassword"
            type="password"
            placeholder="Confirm Password"
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          {state.errors.confirmPassword && (
            <p className="text-red-500 text-sm mt-1">{state.errors.confirmPassword}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white py-2 rounded-lg font-semibold cursor-pointer"
        >
          {isPending ? "Creating account..." : "Register"}
        </button>
      </form>

      <p className="text-sm text-gray-600 text-center mt-5">
        Already have an account?{" "}
        <Link
          to="/login"
          state={{ from }}
          className="text-indigo-600 hover:underline font-semibold"
        >
          Login
        </Link>
      </p>
    </div>
  );
}

export default Register;
