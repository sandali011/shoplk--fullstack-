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
    <div className="max-w-sm mx-auto bg-white border border-stone-200 p-8 mt-8">
      <p className="text-[0.6875rem] uppercase tracking-[0.18em] text-stone-500 text-center mb-1">
        Member Access
      </p>
      <h1 className="text-2xl font-semibold text-stone-900 mb-6 text-center">Sign In</h1>

      {state.formError && (
        <p className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 px-3 py-2 text-center">
          {state.formError}
        </p>
      )}

      <form action={formAction} className="flex flex-col gap-4">
        <div>
          <input
            name="identifier"
            defaultValue={state.identifier}
            autoFocus
            autoComplete="username"
            placeholder="Username or Email"
            className="w-full border border-stone-300 px-4 py-2.5 text-sm focus:outline-none focus:border-stone-900"
          />
          {state.errors.identifier && (
            <p className="text-red-600 text-xs mt-1">{state.errors.identifier}</p>
          )}
        </div>

        <div>
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="Password"
            className="w-full border border-stone-300 px-4 py-2.5 text-sm focus:outline-none focus:border-stone-900"
          />
          {state.errors.password && (
            <p className="text-red-600 text-xs mt-1">{state.errors.password}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="bg-stone-900 hover:bg-stone-800 disabled:bg-stone-300 text-white py-3 text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer"
        >
          {isPending ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <p className="text-sm text-stone-600 text-center mt-5">
        Don&apos;t have an account?{" "}
        <Link
          to="/register"
          state={{ from }}
          className="text-stone-900 hover:underline font-semibold"
        >
          Register
        </Link>
      </p>
    </div>
  );
}

export default Login;
