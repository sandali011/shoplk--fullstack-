import { Link } from "react-router";
import { useCart } from "../context/CartContext";

function Cart() {
  const { cart, dispatch, totalPrice, totalItems } = useCart();

  if (cart.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-2xl text-gray-500 mb-4">Your Cart Is Empty 🛒</p>
        <Link to="/" className="text-indigo-600 hover:underline font-semibold">
          Start Shopping →
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Your Cart ({totalItems})</h1>

      <div className="bg-white rounded-xl shadow divide-y divide-gray-100">
        {cart.map((item) => {
          const atMaxStock = typeof item.stock === "number" && item.qty >= item.stock;
          return (
            <div key={item.id} className="flex flex-wrap sm:flex-nowrap items-center gap-4 p-4">
              <img src={item.thumbnail} alt={item.title} className="w-16 h-16 object-contain" />

              <div className="flex-1 min-w-36">
                <Link
                  to={`/products/${item.id}`}
                  className="font-semibold text-gray-800 hover:text-indigo-600"
                >
                  {item.title}
                </Link>
                <p className="text-gray-500">${Number(item.price).toFixed(2)}</p>
                {typeof item.stock === "number" && (
                  <p className="text-xs text-gray-400">Available stock: {item.stock}</p>
                )}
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
                  disabled={atMaxStock}
                  aria-label="Increase quantity"
                  className="w-8 h-8 bg-gray-100 hover:bg-gray-200 disabled:opacity-40 rounded cursor-pointer font-bold"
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
          );
        })}
      </div>

      <div className="mt-6 bg-white rounded-xl shadow p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <p className="text-sm text-gray-500">Free island-wide delivery included</p>
          <p className="text-2xl font-bold">
            Total: <span className="text-indigo-600">${totalPrice.toFixed(2)}</span>
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => dispatch({ type: "CLEAR" })}
            className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 rounded-lg cursor-pointer text-gray-700 font-medium"
          >
            Clear Cart
          </button>

          <Link
            to="/checkout"
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold"
          >
            Proceed to Checkout →
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Cart;
