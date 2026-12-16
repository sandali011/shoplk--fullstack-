import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import Modal from "../components/Modal";

function Cart() {
  const { cart, dispatch, totalPrice } = useCart();
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [showConfirm, setShowConfirm] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");

  async function handleCheckout() {
    setIsSubmitting(true);
    setCheckoutError("");

    try {
      const data = await apiRequest("/api/orders", {
        method: "POST",
        token,
        body: {
          items: cart.map((item) => ({
            productId: item.id,
            qty: item.qty,
          })),
        },
      });

      setShowConfirm(false);
      setPlacedOrder(data.order);
      dispatch({ type: "CLEAR" });
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/login", { replace: true, state: { from: "/cart" } });
        return;
      }
      setCheckoutError(err.message || "Failed to place order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function finishOrder(destination = "/") {
    setPlacedOrder(null);
    navigate(destination);
  }

  if (cart.length === 0 && !placedOrder) {
    return (
      <div className="text-center py-20">
        <p className="text-2xl text-gray-500 mb-4">Your Cart Is Empty 🛒</p>
        <Link to="/" className="text-indigo-600 hover:underline">
          Start Shopping →
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Your Cart</h1>

      <div className="bg-white rounded-xl shadow divide-y divide-gray-100">
        {cart.map((item) => (
          <div key={item.id} className="flex items-center gap-4 p-4">
            <img src={item.thumbnail} alt={item.title} className="w-16 h-16 object-contain" />

            <div className="flex-1">
              <h3 className="font-semibold text-gray-800">{item.title}</h3>
              <p className="text-gray-500">${item.price}</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => dispatch({ type: "CHANGE_QTY", id: item.id, amount: -1 })}
                aria-label="Decrease quantity"
                className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded cursor-pointer font-bold"
              >
                −
              </button>
              <span className="w-8 text-center font-semibold">{item.qty}</span>
              <button
                onClick={() => dispatch({ type: "CHANGE_QTY", id: item.id, amount: 1 })}
                aria-label="Increase quantity"
                className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded cursor-pointer font-bold"
              >
                +
              </button>
            </div>

            <p className="w-24 text-right font-semibold text-gray-800">
              ${(item.price * item.qty).toFixed(2)}
            </p>

            <button
              onClick={() => dispatch({ type: "REMOVE", id: item.id })}
              aria-label="Remove from cart"
              className="text-red-500 hover:text-red-700 cursor-pointer p-2 font-bold"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <div className="mt-6 bg-white rounded-xl shadow p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-2xl font-bold">
          Total: <span className="text-indigo-600">${totalPrice.toFixed(2)}</span>
        </p>

        <div className="flex gap-3">
          <button
            onClick={() => dispatch({ type: "CLEAR" })}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg cursor-pointer text-gray-700"
          >
            Clear Cart
          </button>

          <button
            onClick={() => {
              setCheckoutError("");
              setShowConfirm(true);
            }}
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold cursor-pointer"
          >
            Checkout
          </button>
        </div>
      </div>

      <Modal
        isOpen={showConfirm}
        onClose={() => {
          if (!isSubmitting) setShowConfirm(false);
        }}
      >
        <h2 className="text-xl font-bold text-gray-800 mb-2">Confirm Your Order?</h2>
        <p className="text-gray-600 mb-4">
          Total Amount: <span className="font-bold text-indigo-600">${totalPrice.toFixed(2)}</span>
        </p>

        {checkoutError && (
          <p className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            ⚠️ {checkoutError}
          </p>
        )}

        <div className="flex gap-3 justify-end">
          <button
            onClick={() => setShowConfirm(false)}
            disabled={isSubmitting}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 rounded-lg cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleCheckout}
            disabled={isSubmitting}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white rounded-lg cursor-pointer"
          >
            {isSubmitting ? "Placing Order..." : "Yes, Confirm"}
          </button>
        </div>
      </Modal>

      <Modal isOpen={Boolean(placedOrder)} onClose={() => finishOrder("/")}>
        <div className="text-center">
          <p className="text-5xl mb-3">🎉</p>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Your order is successful!</h2>
          {placedOrder && (
            <p className="text-sm font-semibold text-indigo-600 mb-2">
              Order #{placedOrder.id} — ${Number(placedOrder.total_price).toFixed(2)}
            </p>
          )}
          <p className="text-gray-600 mb-6">Thank you for shopping with ShopLK.</p>
          <div className="flex flex-col gap-2">
            <button
              onClick={() => finishOrder("/orders")}
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg cursor-pointer font-semibold"
            >
              View My Orders
            </button>
            <button
              onClick={() => finishOrder("/")}
              className="w-full py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg cursor-pointer font-semibold"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default Cart;
