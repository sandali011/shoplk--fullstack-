import { useState } from "react";
import { Link } from "react-router";
import { useCart } from "../context/CartContext";
import { useCurrency } from "../context/CurrencyContext";
import Modal from "./Modal";
import { StarMeter } from "./StarRating";

function getStockBadge(stock) {
  if (stock <= 0) {
    return {
      text: "Out of Stock",
      className: "bg-red-50 text-red-700 border-red-200",
    };
  }
  if (stock <= 5) {
    return {
      text: `Only ${stock} left`,
      className: "bg-amber-50 text-amber-800 border-amber-200",
    };
  }
  return {
    text: `In Stock: ${stock}`,
    className: "bg-stone-100 text-stone-700 border-stone-200",
  };
}

function ProductCard({ product }) {
  const [showAdded, setShowAdded] = useState(false);

  const { dispatch } = useCart();
  const { formatPrice } = useCurrency();
  const stockBadge = getStockBadge(product.stock);

  function handleAdd() {
    dispatch({
      type: "ADD",
      product: {
        id: product.id,
        title: product.title,
        price: product.price,
        thumbnail: product.thumbnail,
        stock: product.stock,
      },
      qty: 1,
    });
    setShowAdded(true);
  }

  return (
    <article className="bg-white border border-stone-200/90 hover:border-stone-400 transition-colors p-4 flex flex-col">
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-[0.6875rem] uppercase tracking-[0.12em] text-stone-500 font-medium">
          {product.category.replace(/-/g, " ")}
        </span>
        <span
          className={`text-[0.6875rem] font-medium px-2 py-0.5 border ${stockBadge.className}`}
        >
          {stockBadge.text}
        </span>
      </div>

      <Link to={`/products/${product.id}`} className="group block">
        <div className="bg-[#F6F5F1] mb-4 p-4 aspect-[4/3] flex items-center justify-center overflow-hidden">
          <img
            src={product.thumbnail}
            alt={product.title}
            loading="lazy"
            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
          />
        </div>
        <h3 className="font-semibold text-stone-900 line-clamp-1 group-hover:underline">
          {product.title}
        </h3>
      </Link>

      <div className="mt-1.5">
        <StarMeter
          value={product.rating}
          size="0.9rem"
          count={product.review_count > 0 ? product.review_count : null}
        />
      </div>

      <div className="mt-auto pt-4 flex items-center justify-between gap-3">
        <span className="text-base font-semibold text-stone-900">
          {formatPrice(product.price)}
        </span>

        <button
          type="button"
          onClick={handleAdd}
          disabled={product.stock === 0}
          className="bg-stone-900 hover:bg-stone-800 disabled:bg-stone-300 text-white text-[0.6875rem] uppercase tracking-[0.12em] px-3.5 py-2 font-semibold transition-colors cursor-pointer"
        >
          {product.stock === 0 ? "Sold Out" : "Add to Bag"}
        </button>
      </div>

      <Modal isOpen={showAdded} onClose={() => setShowAdded(false)}>
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.18em] text-stone-500 mb-2">Added to Bag</p>
          <h3 className="text-xl font-semibold text-stone-900 mb-2">Ready in Your Bag</h3>
          <p className="text-sm text-stone-600 mb-6">
            <span className="font-semibold text-stone-900">&quot;{product.title}&quot;</span> has
            been added to your bag.
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShowAdded(false)}
              className="flex-1 py-2.5 border border-stone-300 hover:border-stone-900 text-stone-800 text-xs uppercase tracking-[0.12em] font-semibold cursor-pointer"
            >
              Keep Shopping
            </button>
            <Link
              to="/cart"
              onClick={() => setShowAdded(false)}
              className="flex-1 py-2.5 bg-stone-900 hover:bg-stone-800 text-white text-xs uppercase tracking-[0.12em] font-semibold text-center"
            >
              View Bag
            </Link>
          </div>
        </div>
      </Modal>
    </article>
  );
}

export default ProductCard;
