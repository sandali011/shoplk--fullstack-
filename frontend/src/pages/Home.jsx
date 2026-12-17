import { useState, useMemo, useRef, useEffect, useDeferredValue } from "react";
import { useSearchParams } from "react-router";
import { API_BASE_URL } from "../api/client";
import { useFetch } from "../hooks/useFetch";
import ProductCard from "../components/ProductCard";

function Home() {
  const { data, loading, error } = useFetch(`${API_BASE_URL}/api/products?limit=100`);
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [inStockOnly, setInStockOnly] = useState(false);
  const searchRef = useRef(null);
  const catalogRef = useRef(null);

  const sort = searchParams.get("sort") || "default";
  const focusParam = searchParams.get("focus");

  const deferredSearch = useDeferredValue(search);
  const isStale = search !== deferredSearch;

  useEffect(() => {
    if (focusParam === "search") {
      searchRef.current?.focus({ preventScroll: false });
    }
  }, [focusParam]);

  function setSort(nextSort) {
    const next = new URLSearchParams(searchParams);
    if (nextSort === "default") {
      next.delete("sort");
    } else {
      next.set("sort", nextSort);
    }
    setSearchParams(next, { replace: true });
  }

  function scrollToCatalog(nextSort = null) {
    if (nextSort) {
      setSort(nextSort);
    }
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
      {/* Full-Width Editorial Luxury Hero Banner */}
      <section className="relative bg-[#1c1b19] text-white overflow-hidden min-h-[30rem] lg:min-h-[36rem] flex items-center">
        <img
          src="/hero-editorial.jpg"
          alt="Minimalist concrete gallery displaying curated ShopLK fragrance and lifestyle essentials"
          fetchPriority="high"
          className="absolute inset-0 w-full h-full object-cover object-[72%_center] sm:object-right"
        />

        {/* Subtle editorial scrim for crisp typography contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#141311]/90 via-[#141311]/65 to-[#141311]/15"
        />

        <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="max-w-xl space-y-6">
            <span className="inline-block border border-white/30 bg-[#1c1b19]/80 px-3.5 py-1.5 text-[0.6875rem] font-semibold tracking-[0.18em] uppercase text-white">
              Collection 01 &mdash; Curated Essentials
            </span>

            <h1 className="hero-headline font-semibold tracking-tight text-white">
              Architectural
              <br />
              Minimalism.
              <br />
              Everyday Luxury.
            </h1>

            <p className="hero-subcopy text-sm sm:text-base text-stone-200/90 max-w-md leading-relaxed">
              Curated beauty, signature fragrances, and modern living essentials. Selected for
              clean design and dispatched across Sri Lanka and worldwide.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => scrollToCatalog("default")}
                className="bg-white hover:bg-stone-100 text-stone-950 px-6 py-3.5 text-xs font-semibold tracking-[0.16em] uppercase transition-colors cursor-pointer"
              >
                Shop Collection &rarr;
              </button>
              <button
                type="button"
                onClick={() => scrollToCatalog("rating")}
                className="border border-white/55 bg-black/40 hover:bg-white/15 text-white px-6 py-3.5 text-xs font-semibold tracking-[0.16em] uppercase transition-colors cursor-pointer"
              >
                Explore Top Rated
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Section */}
      <section
        id="catalog"
        ref={catalogRef}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-6"
      >
        {/* Editorial Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-stone-200 mb-6">
          <div>
            <p className="text-[0.6875rem] uppercase tracking-[0.18em] text-stone-500 font-medium mb-1">
              Curated Archive
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-stone-900">
              All Essentials
            </h2>
          </div>

          {!loading && !error && (
            <p className="text-xs uppercase tracking-[0.12em] text-stone-500">
              Showing{" "}
              <span className="font-semibold text-stone-900">{filteredProducts.length}</span> of{" "}
              {products.length} items
            </p>
          )}
        </div>

        {/* Search, Category, Sort & In-Stock Filter Bar */}
        <div className="flex flex-col sm:flex-row flex-wrap gap-3 mb-5">
          <input
            ref={searchRef}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            enterKeyHint="search"
            placeholder="Search products..."
            aria-label="Search products"
            className="flex-1 min-w-48 border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-stone-900"
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
            className="border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-800 capitalize focus:outline-none focus:border-stone-900"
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
            className="border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-800 focus:outline-none focus:border-stone-900"
          >
            <option value="default">Sort: Featured</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>

          <label className="inline-flex items-center gap-2 border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-700 cursor-pointer select-none hover:border-stone-900 transition-colors">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="accent-stone-900 w-4 h-4"
            />
            <span>In Stock Only</span>
          </label>
        </div>

        {/* Quick Category Pills */}
        {!loading && !error && categories.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto sm:flex-wrap sm:overflow-visible pb-3 mb-6">
            {categories.map((c) => {
              const active = category === c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`shrink-0 px-3.5 py-1.5 text-xs uppercase tracking-[0.12em] font-medium border transition-colors cursor-pointer ${
                    active
                      ? "bg-stone-900 text-white border-stone-900"
                      : "bg-white text-stone-600 border-stone-200 hover:border-stone-900 hover:text-stone-900"
                  }`}
                >
                  {c === "all" ? "All" : c.replace(/-/g, " ")}
                </button>
              );
            })}
          </div>
        )}

        {loading && (
          <p className="text-center text-stone-500 py-16 text-sm uppercase tracking-[0.14em]">
            Loading collection...
          </p>
        )}

        {error && (
          <p className="text-center text-red-600 bg-red-50 border border-red-200 py-6 text-sm">
            ⚠️ {error}
          </p>
        )}

        {!loading && !error && filteredProducts.length === 0 && (
          <div className="text-center py-16 border border-stone-200 bg-white">
            <p className="text-stone-600 mb-3">No products match your current filter.</p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategory("all");
                setInStockOnly(false);
                setSort("default");
              }}
              className="text-xs uppercase tracking-[0.14em] font-semibold underline text-stone-900 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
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
      </section>
    </div>
  );
}

export default Home;
