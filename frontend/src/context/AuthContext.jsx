import { createContext, useContext, useEffect } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { apiRequest } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useLocalStorage("shoplk_auth", { user: null, token: null });

  const user = auth?.user ?? null;
  const token = auth?.token ?? null;

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();

    apiRequest("/api/auth/me", { token, signal: controller.signal })
      .then((data) => {
        if (data?.user) {
          setAuth({ user: data.user, token });
        }
      })
      .catch((err) => {
        if (err.status === 401) {
          setAuth({ user: null, token: null });
        }
      });

    return () => controller.abort();
    // Only re-verify when token changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function login(identifier, password) {
    const data = await apiRequest("/api/auth/login", {
      method: "POST",
      body: { identifier, password },
    });
    setAuth({ user: data.user, token: data.token });
    return data.user;
  }

  async function register(username, email, password) {
    const data = await apiRequest("/api/auth/register", {
      method: "POST",
      body: { username, email, password },
    });
    setAuth({ user: data.user, token: data.token });
    return data.user;
  }

  function logout() {
    setAuth({ user: null, token: null });
  }

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
