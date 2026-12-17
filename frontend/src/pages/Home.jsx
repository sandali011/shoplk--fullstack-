import { useState, useMemo, useRef, useEffect, useDeferredValue } from "react";
import { Link } from "react-router";
import { API_BASE_URL } from "../api/client";
import { useFetch } from "../hooks/useFetch";
import ProductCard from "../components/ProductCard";

function pickHeroShowcase(products) {
  if (!products || products.length === 0) return [];
  const preferredCategories = ["fragrances", "beauty", "mens-watches", "laptops", "womens-bags", "mobile-accessories"];
  const picked = [];
  const usedIds = new Set();

  for (const cat of preferredCategories) {
    const match = products.find((p) => p.category === cat && p.stock > 0 && !usedIds.has(p.id));
    if (match) {
      picked.push(match);
      usedIds.add(match.id);
    }
    if (picked.length === 4) break;
  }

  for (const p of products) {
    if (picked.length === 4) break;
    if (!usedIds.has(p.id) && p.stock > 0) {
      picked.push(p);
      usedIds.add(p.id);
    }
  }

  return picked;
}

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
  const heroItems = useMemo(() => pickHeroShowcase(products), [products]);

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
      {/* Dark Midnight-Navy & Indigo Contrasting Hero Banner (pops over light bg-gray-50) */}
      <section className="relative rounded-2xl bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#312E81] text-white shadow-xl overflow-hidden mb-10 border border-indigo-900/60">
        {/* Subtle ambient glow accents */}
        <div
          aria-hidden="true"
          className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-24 right-1/4 w-72 h-72 rounded-full bg-amber-400/10 blur-3xl pointer-events-none"
        />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-5 items-center p-6 sm:p-8 lg:p-10">
          {/* Left Column (5 cols): Headline, Copy, Vibrant CTAs */}
          <div className="lg:col-span-5 space-y-4 text-center lg:text-left">
            <span className="inline-flex items-center gap-2 bg-indigo-500/25 border border-indigo-400/30 text-indigo-200 text-xs font-semibold uppercase tracking-wider px-3.5 py-1.5 rounded-full">
              🛍️ Island-Wide Delivery &bull; COD &amp; Card
            </span>

            <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold leading-tight tracking-tight text-white">
              Shop Smarter.{" "}
              <span className="text-amber-300">Live Stylish.</span>
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-md mx-auto lg:mx-0">
              Explore 100+ curated beauty, fragrances, watches, laptops, and lifestyle essentials
              with live stock tracking and fast checkout.
            </p>

            <div className="flex flex-wrap justify-center lg:justify-start gap-3 pt-1">
              <button
                type="button"
                onClick={() => handleExplore("default")}
                className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm px-6 py-3 rounded-xl shadow-lg shadow-amber-400/20 transition-colors cursor-pointer"
              >
                Shop Collection &rarr;
              </button>
              <button
                type="button"
                onClick={() => handleExplore("rating")}
                className="bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-sm px-5 py-3 rounded-xl backdrop-blur-sm transition-colors cursor-pointer"
              >
                Top Rated ⭐
              </button>
            </div>

            <div className="flex flex-wrap justify-center lg:justify-start items-center gap-x-5 gap-y-1.5 pt-1 text-xs font-medium text-slate-300">
              <span>✓ {products.length || 100}+ Products</span>
              <span>✓ Verified Reviews</span>
              <span>✓ Easy Cancel</span>
            </div>
          </div>

          {/* Center Column (4 cols): Stylish Shopper with Sunglasses & Bags */}
          <div className="lg:col-span-4 relative flex justify-center">
            <div className="relative w-full max-w-sm">
              {/* Top-left floating badge */}
              <div className="hidden sm:flex items-center gap-2 bg-white text-gray-800 rounded-xl shadow-lg px-3 py-2 absolute -top-3 -left-3 z-20">
                <span className="text-amber-500 text-sm" aria-hidden="true">★</span>
                <div className="leading-tight">
                  <p className="text-[11px] font-bold text-gray-900">Customer Ratings</p>
                  <p className="text-[10px] text-amber-500 font-semibold">★★★★★ Verified</p>
                </div>
              </div>

              {/* Shopper Portrait */}
              <div className="rounded-2xl overflow-hidden border border-white/15 shadow-2xl bg-slate-800 aspect-[4/3] lg:aspect-[5/4]">
                <img
                  src="/hero-shopper.jpg"
                  alt="Stylish shopper wearing sunglasses and carrying shopping bags"
                  fetchPriority="high"
                  className="w-full h-full object-cover object-top"
                />
              </div>

              {/* Bottom-right floating badge */}
              <div className="hidden sm:flex items-center gap-2 bg-white text-gray-800 rounded-xl shadow-lg px-3 py-2 absolute -bottom-3 -right-3 z-20">
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-xs font-bold">
                  ✓
                </span>
                <div className="leading-tight">
                  <p className="text-[11px] font-bold text-gray-900">100% Secure</p>
                  <p className="text-[10px] text-gray-500">COD &amp; Card</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column (3 cols): Live Curated Product Cards flanking the shopper */}
          <div className="lg:col-span-3">
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-2.5">
              {heroItems.length > 0
                ? heroItems.map((item) => (
                    <Link
                      key={item.id}
                      to={`/products/${item.id}`}
                      className="group flex items-center gap-3 bg-[#1E293B]/90 hover:bg-[#273549] border border-white/10 hover:border-amber-400/50 rounded-xl p-2 transition-all shadow-md"
                    >
                      <div className="w-11 h-11 shrink-0 rounded-lg bg-white p-1 flex items-center justify-center overflow-hidden">
                        <img
                          src={item.thumbnail}
                          alt={item.title}
                          className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] uppercase tracking-wider text-indigo-300 font-semibold truncate">
                          {item.category.replace(/-/g, " ")}
                        </p>
                        <p className="text-xs font-semibold text-white truncate group-hover:text-amber-300">
                          {item.title}
                        </p>
                        <p className="text-xs font-bold text-amber-300">${item.price}</p>
                      </div>
                    </Link>
                  ))
                : [0, 1, 2, 3].map((n) => (
                    <div
                      key={n}
                      className="h-14 rounded-xl bg-white/10 border border-white/10 animate-pulse"
                    />
                  ))}
            </div>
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
