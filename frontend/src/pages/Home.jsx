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
      {/* Bright Responsive 2-Column Hero Card matching ShopLK Indigo & White UI */}
      <section className="relative rounded-2xl bg-gradient-to-br from-white via-indigo-50/70 to-amber-50/50 border border-indigo-100 shadow-sm overflow-hidden mb-10">
        {/* Soft decorative background shapes */}
        <div
          aria-hidden="true"
          className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-indigo-200/40 blur-3xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-24 left-1/3 w-72 h-72 rounded-full bg-amber-200/35 blur-3xl pointer-events-none"
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-6 sm:p-10 lg:p-12">
          {/* Left Column: Headline, Description, CTAs */}
          <div className="lg:col-span-6 space-y-5 text-center lg:text-left">
            <span className="inline-flex items-center gap-2 bg-indigo-100/80 text-indigo-700 text-xs font-semibold uppercase tracking-wider px-3.5 py-1.5 rounded-full">
              🛍️ Island-Wide Delivery &bull; COD &amp; Card
            </span>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 leading-tight tracking-tight">
              Everything You Love,{" "}
              <span className="text-indigo-600">Delivered Fast.</span>
            </h1>

            <p className="text-sm sm:text-base text-gray-600 leading-relaxed max-w-lg mx-auto lg:mx-0">
              Shop curated beauty, signature fragrances, watches, laptops, and everyday essentials
              with live stock tracking, verified reviews, and secure checkout.
            </p>

            <div className="flex flex-wrap justify-center lg:justify-start gap-3 pt-1">
              <button
                type="button"
                onClick={() => handleExplore("default")}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm px-6 py-3 rounded-xl shadow-sm transition-colors cursor-pointer"
              >
                Shop Collection &rarr;
              </button>
              <button
                type="button"
                onClick={() => handleExplore("rating")}
                className="bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 font-semibold text-sm px-6 py-3 rounded-xl shadow-sm transition-colors cursor-pointer"
              >
                Top Rated ⭐
              </button>
            </div>

            <div className="flex flex-wrap justify-center lg:justify-start items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-gray-500">
              <span>✓ {products.length || 100}+ Curated Items</span>
              <span>✓ Real-Time Stock</span>
              <span>✓ Easy Order Cancel</span>
            </div>
          </div>

          {/* Right Column: Curated Live Items Bento + Trust Badges */}
          <div className="lg:col-span-6 relative">
            {/* Soft Indigo Arch Backdrop */}
            <div className="relative mx-auto max-w-md bg-gradient-to-b from-indigo-500 to-indigo-700 rounded-3xl p-4 sm:p-5 shadow-lg">
              {/* Floating Trust Badge: Top Left */}
              <div className="hidden sm:flex items-center gap-2 bg-white rounded-xl shadow-md px-3 py-2 border border-gray-100 absolute -top-4 -left-4 z-20">
                <span className="text-base" aria-hidden="true">⭐</span>
                <div className="leading-tight">
                  <p className="text-xs font-bold text-gray-800">Customer Ratings</p>
                  <p className="text-[11px] text-amber-500 font-semibold">★★★★★ Verified Reviews</p>
                </div>
              </div>

              {/* Floating Trust Badge: Bottom Right */}
              <div className="hidden sm:flex items-center gap-2 bg-white rounded-xl shadow-md px-3 py-2 border border-gray-100 absolute -bottom-4 -right-4 z-20">
                <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-xs font-bold">
                  ✓
                </span>
                <div className="leading-tight">
                  <p className="text-xs font-bold text-gray-800">100% Secure Payment</p>
                  <p className="text-[11px] text-gray-500">COD &amp; Card Accepted</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {heroItems.length > 0
                  ? heroItems.map((item, idx) => (
                      <Link
                        key={item.id}
                        to={`/products/${item.id}`}
                        className="group bg-white rounded-2xl p-3 shadow-sm hover:shadow-md transition flex flex-col"
                      >
                        <div className="bg-gray-50 rounded-xl h-24 sm:h-28 flex items-center justify-center p-2 mb-2 overflow-hidden">
                          <img
                            src={item.thumbnail}
                            alt={item.title}
                            fetchPriority={idx === 0 ? "high" : undefined}
                            className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                          />
                        </div>
                        <p className="text-[11px] text-indigo-600 font-medium capitalize truncate">
                          {item.category.replace(/-/g, " ")}
                        </p>
                        <p className="text-xs font-semibold text-gray-800 truncate group-hover:text-indigo-600">
                          {item.title}
                        </p>
                        <p className="text-xs font-bold text-gray-900 mt-0.5">${item.price}</p>
                      </Link>
                    ))
                  : [0, 1, 2, 3].map((n) => (
                      <div
                        key={n}
                        className="bg-white/90 rounded-2xl p-3 h-40 sm:h-44 animate-pulse flex flex-col justify-between"
                      >
                        <div className="bg-indigo-100/60 rounded-xl h-24" />
                        <div className="space-y-1.5">
                          <div className="h-2.5 bg-gray-200 rounded w-1/2" />
                          <div className="h-3 bg-gray-200 rounded w-3/4" />
                        </div>
                      </div>
                    ))}
              </div>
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
