import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import Modal from "./Modal";
import { StarMeter } from "./StarRating";

function getStockBadge(stock) {
  if (stock <= 0) {
    return {
      text: "Out of Stock",
      className: "bg-red-50 text-red-600 border-red-200",
    };
  }
  if (stock <= 5) {
    return {
      text: `Only ${stock} left`,
      className: "bg-amber-50 text-amber-700 border-amber-200",
    };
  }
  return {
    text: `In Stock: ${stock}`,
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  };
}

function ProductCard({ product }) {
  const [showAdded, setShowAdded] = useState(false);

  const { user } = useAuth();
  const { dispatch, savePendingItem } = useCart();
  const navigate = useNavigate();
  const stockBadge = getStockBadge(product.stock);

  function handleAdd() {
    const cartProduct = {
      id: product.id,
      title: product.title,
      price: product.price,
      thumbnail: product.thumbnail,
      stock: product.stock,
    };

    if (!user) {
      savePendingItem(cartProduct, 1);
      navigate("/register", {
        state: { from: "/cart", pendingProductTitle: product.title },
      });
      return;
    }

    dispatch({
      type: "ADD",
      product: cartProduct,
      qty: 1,
    });
    setShowAdded(true);
  }

  return (
    <div className="bg-white rounded-xl shadow hover:shadow-lg transition p-4 flex flex-col">
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-xs text-gray-500 capitalize">{product.category}</span>
        <span
          className={`text-xs font-medium px-2 py-0.5 rounded-full border ${stockBadge.className}`}
        >
          {stockBadge.text}
        </span>
      </div>

      <Link to={`/products/${product.id}`} className="group">
        <img
          src={product.thumbnail}
          alt={product.title}
          loading="lazy"
          className="w-full h-40 object-contain mb-3 group-hover:scale-105 transition-transform"
        />
        <h3 className="font-semibold text-gray-800 line-clamp-1 group-hover:text-indigo-600">
          {product.title}
        </h3>
      </Link>

      <div className="mt-1.5">
        <StarMeter
          value={product.rating}
          size="0.95rem"
          count={product.review_count > 0 ? product.review_count : null}
        />
      </div>

      <div className="mt-auto pt-3 flex items-center justify-between">
        <span className="text-lg font-bold text-indigo-600">${Number(product.price).toFixed(2)}</span>

        <button
          onClick={handleAdd}
          disabled={product.stock === 0}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white text-sm px-3 py-1.5 rounded-lg font-medium cursor-pointer"
        >
          {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
        </button>
      </div>

      <Modal isOpen={showAdded} onClose={() => setShowAdded(false)}>
        <div className="text-center">
          <p className="text-5xl mb-3">✅</p>
          <h3 className="text-xl font-bold text-gray-800 mb-2">Successfully Added!</h3>
          <p className="text-sm text-gray-600 mb-6">
            <span className="font-semibold text-gray-800">&quot;{product.title}&quot;</span>{" "}
            added to your cart.
          </p>

          <div className="flex gap-2">
            <button
              onClick={() => setShowAdded(false)}
              className="flex-1 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-semibold cursor-pointer"
            >
              Keep Shopping
            </button>
            <Link
              to="/cart"
              onClick={() => setShowAdded(false)}
              className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold text-center"
            >
              View Cart
            </Link>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default ProductCard;
