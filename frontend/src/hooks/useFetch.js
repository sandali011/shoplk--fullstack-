import { useState, useEffect } from "react";

export function useFetch(url, token = null) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(url));
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!url) return;

    const controller = new AbortController();

    async function fetchData() {
      setLoading(true);
      setError(null);
      try {
        const headers = {};
        if (token) {
          headers.Authorization = `Bearer ${token}`;
        }

        const res = await fetch(url, { signal: controller.signal, headers });
        const json = await res.json().catch(() => null);

        if (!res.ok) {
          throw new Error(json?.message || `Could not fetch data (${res.status})`);
        }
        setData(json);
      } catch (err) {
        if (err.name !== "AbortError") setError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    fetchData();

    return () => controller.abort();
  }, [url, token]);

  return { data, loading: Boolean(url) && loading, error };
}
