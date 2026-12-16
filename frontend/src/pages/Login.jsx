import { useActionState } from "react";
import { Link, useNavigate, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext";

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from || "/";

  async function loginAction(prevState, formData) {
    const identifier = formData.get("identifier").trim();
    const password = formData.get("password");

    const errors = {};
    if (identifier.length < 3) {
      errors.identifier = "Username or email must be at least 3 characters";
    }
    if (password.length < 6) {
      errors.password = "Password must be at least 6 characters";
    }
    if (Object.keys(errors).length > 0) {
      return { errors, identifier, formError: "" };
    }

    try {
      await login(identifier, password);
      navigate(from, { replace: true });
      return { errors: {}, identifier: "", formError: "" };
    } catch (err) {
      return {
        errors: err.errors || {},
        identifier,
        formError: err.message || "Login failed. Please try again.",
      };
    }
  }

  const [state, formAction, isPending] = useActionState(loginAction, {
    errors: {},
    identifier: "",
    formError: "",
  });

  return (
    <div className="max-w-sm mx-auto bg-white rounded-2xl shadow p-8 mt-10">
      <h1 className="text-2xl font-bold text-gray-800 mb-6 text-center">Login</h1>

      {state.formError && (
        <p className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-center">
          {state.formError}
        </p>
      )}

      <form action={formAction} className="flex flex-col gap-4">
        <div>
          <input
            name="identifier"
            defaultValue={state.identifier}
            autoFocus
            placeholder="Username or Email"
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          {state.errors.identifier && (
            <p className="text-red-500 text-sm mt-1">{state.errors.identifier}</p>
          )}
        </div>

        <div>
          <input
            name="password"
            type="password"
            placeholder="Password"
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          {state.errors.password && (
            <p className="text-red-500 text-sm mt-1">{state.errors.password}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white py-2 rounded-lg font-semibold cursor-pointer"
        >
          {isPending ? "Logging in..." : "Login"}
        </button>
      </form>

      <p className="text-sm text-gray-600 text-center mt-5">
        Don&apos;t have an account?{" "}
        <Link
          to="/register"
          state={{ from }}
          className="text-indigo-600 hover:underline font-semibold"
        >
          Register
        </Link>
      </p>
    </div>
  );
}

export default Login;
