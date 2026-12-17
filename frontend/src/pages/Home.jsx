import { useState, useMemo, useRef, useEffect, useDeferredValue } from "react";
import { API_BASE_URL } from "../api/client";
import { useFetch } from "../hooks/useFetch";
import ProductCard from "../components/ProductCard";

function Home() {
  const { data, loading, error } = useFetch(`${API_BASE_URL}/api/products?limit=100`);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("default");
  const [inStockOnly, setInStockOnly] = useState(false);
  const searchRef = useRef(null);
  const catalogRef = useRef(null);

  const deferredSearch = useDeferredValue(search);
  const isStale = search !== deferredSearch;

  useEffect(() => {
    searchRef.current?.focus();
  }, []);

  function handleExplore(nextSort = null) {
    if (nextSort) setSort(nextSort);
    catalogRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  const products = useMemo(() => data?.products ?? [], [data]);

  const categoryCounts = useMemo(() => {
    const counts = new Map();
    for (const p of products) {
      counts.set(p.category, (counts.get(p.category) || 0) + 1);
    }
    return counts;
  }, [products]);

  const categories = useMemo(
    () => ["all", ...Array.from(categoryCounts.keys()).sort()],
    [categoryCounts]
  );

  const filteredProducts = useMemo(() => {
    let result = products.filter((p) =>
      p.title.toLowerCase().includes(deferredSearch.toLowerCase())
    );

    if (category !== "all") {
      result = result.filter((p) => p.category === category);
    }

    if (inStockOnly) {
      result = result.filter((p) => p.stock > 0);
    }

    if (sort === "low") result = [...result].sort((a, b) => a.price - b.price);
    if (sort === "high") result = [...result].sort((a, b) => b.price - a.price);
    if (sort === "rating") result = [...result].sort((a, b) => b.rating - a.rating);

    return result;
  }, [products, deferredSearch, category, inStockOnly, sort]);

  return (
    <div>
      {/* Editorial Hero Banner matching ShopLK Indigo & Clean UI */}
      <section className="relative rounded-2xl overflow-hidden shadow-lg bg-indigo-950 text-white mb-10">
        <img
          src="/hero-banner.jpg"
          alt="ShopLK curated beauty, fragrances, and modern lifestyle essentials"
          fetchPriority="high"
          className="absolute inset-0 w-full h-full object-cover object-right"
        />

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-indigo-950/95 via-indigo-900/75 to-slate-900/20"
        />

        <div className="relative z-10 px-6 sm:px-10 py-12 sm:py-16 max-w-xl space-y-4">
          <span className="inline-block bg-indigo-500/30 border border-indigo-300/30 text-indigo-100 text-xs font-semibold uppercase tracking-widest px-3 py-1 rounded-full">
            Island-Wide Delivery &bull; COD &amp; Card
          </span>

          <h1 className="text-3xl sm:text-5xl font-bold leading-tight tracking-tight">
            Everyday Luxury.
            <br />
            Curated For You.
          </h1>

          <p className="text-sm sm:text-base text-indigo-100/90 leading-relaxed max-w-md">
            Discover signature fragrances, beauty favorites, and modern lifestyle essentials with
            live stock tracking and fast checkout across Sri Lanka.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => handleExplore("default")}
              className="bg-white hover:bg-indigo-50 text-indigo-700 font-semibold text-sm px-5 py-2.5 rounded-lg shadow transition-colors cursor-pointer"
            >
              Shop Collection &rarr;
            </button>
            <button
              type="button"
              onClick={() => handleExplore("rating")}
              className="bg-indigo-600/80 hover:bg-indigo-600 border border-indigo-300/40 text-white font-semibold text-sm px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
            >
              Top Rated ⭐
            </button>
          </div>
        </div>
      </section>

      <h2 ref={catalogRef} className="text-3xl font-bold text-gray-800 mb-6">
        All Products
      </h2>

      <div className="flex flex-col sm:flex-row flex-wrap gap-3 mb-6">
        <input
          ref={searchRef}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          enterKeyHint="search"
          placeholder="🔍 Search Product..."
          className="flex-1 min-w-48 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter by category"
          className="border border-gray-300 rounded-lg px-4 py-2 capitalize bg-white"
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c === "all"
                ? `All categories (${products.length})`
                : `${c} (${categoryCounts.get(c) || 0})`}
            </option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          aria-label="Sort products"
          className="border border-gray-300 rounded-lg px-4 py-2 bg-white"
        >
          <option value="default">Sort: Default</option>
          <option value="low">Price: Low → High</option>
          <option value="high">Price: High → Low</option>
          <option value="rating">Top Rated ⭐</option>
        </select>

        <label className="inline-flex items-center gap-2 border border-gray-300 rounded-lg px-4 py-2 bg-white text-sm text-gray-700 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="accent-indigo-600 w-4 h-4"
          />
          In Stock Only
        </label>
      </div>

      {loading && <p className="text-center text-gray-500 py-10">Loading products...</p>}

      {error && (
        <p className="text-center text-red-500 bg-red-50 rounded-lg py-6">⚠️ {error}</p>
      )}

      {!loading && !error && filteredProducts.length === 0 && (
        <p className="text-center text-gray-500 py-10">No products found 😕</p>
      )}

      {!loading && !error && (
        <p className="text-sm text-gray-500 mb-4">
          Showing{" "}
          <span className="font-bold text-indigo-600">{filteredProducts.length}</span> of{" "}
          {products.length} products
        </p>
      )}

      <div
        className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 transition-opacity ${
          isStale ? "opacity-60" : "opacity-100"
        }`}
      >
        {filteredProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}

export default Home;
