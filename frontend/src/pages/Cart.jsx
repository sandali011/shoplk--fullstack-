import { Link } from "react-router";
import { useCart } from "../context/CartContext";
import { useCurrency } from "../context/CurrencyContext";

function Cart() {
  const { cart, dispatch, totalPrice, totalItems } = useCart();
  const { formatPrice } = useCurrency();

  if (cart.length === 0) {
    return (
      <div className="text-center py-24 bg-white border border-stone-200 p-8">
        <p className="text-xs uppercase tracking-[0.18em] text-stone-500 mb-2">Shopping Bag</p>
        <p className="text-2xl font-semibold text-stone-900 mb-5">Your Bag Is Empty</p>
        <Link
          to="/"
          className="inline-block bg-stone-900 hover:bg-stone-800 text-white px-6 py-3 text-xs uppercase tracking-[0.14em] font-semibold"
        >
          Explore Collection &rarr;
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="pb-4 border-b border-stone-200 mb-6 flex items-end justify-between">
        <div>
          <p className="text-[0.6875rem] uppercase tracking-[0.18em] text-stone-500 font-medium mb-1">
            Review Selection
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-stone-900">
            Your Bag ({totalItems})
          </h1>
        </div>
        <Link to="/" className="text-xs uppercase tracking-[0.12em] text-stone-600 hover:text-stone-900 underline">
          Continue Shopping
        </Link>
      </div>

      <div className="bg-white border border-stone-200 divide-y divide-stone-200">
        {cart.map((item) => {
          const atMaxStock = typeof item.stock === "number" && item.qty >= item.stock;
          return (
            <div key={item.id} className="flex flex-wrap sm:flex-nowrap items-center gap-4 p-4 sm:p-5">
              <div className="bg-[#F6F5F1] p-2 shrink-0">
                <img src={item.thumbnail} alt={item.title} className="w-16 h-16 object-contain" />
              </div>

              <div className="flex-1 min-w-36">
                <Link
                  to={`/products/${item.id}`}
                  className="font-semibold text-stone-900 hover:underline"
                >
                  {item.title}
                </Link>
                <p className="text-sm text-stone-500">{formatPrice(item.price)}</p>
                {typeof item.stock === "number" && (
                  <p className="text-xs text-stone-400">Available stock: {item.stock}</p>
                )}
              </div>

              <div className="inline-flex items-center border border-stone-300">
                <button
                  onClick={() => dispatch({ type: "CHANGE_QTY", id: item.id, amount: -1 })}
                  aria-label="Decrease quantity"
                  className="w-8 h-8 hover:bg-stone-100 cursor-pointer font-semibold"
                >
                  −
                </button>
                <span className="w-8 text-center text-sm font-semibold border-x border-stone-200">
                  {item.qty}
                </span>
                <button
                  onClick={() => dispatch({ type: "CHANGE_QTY", id: item.id, amount: 1 })}
                  disabled={atMaxStock}
                  aria-label="Increase quantity"
                  className="w-8 h-8 hover:bg-stone-100 disabled:opacity-40 cursor-pointer font-semibold"
                >
                  +
                </button>
              </div>

              <p className="w-28 text-right font-semibold text-stone-900">
                {formatPrice(item.price * item.qty)}
              </p>

              <button
                onClick={() => dispatch({ type: "REMOVE", id: item.id })}
                aria-label="Remove from bag"
                className="text-stone-400 hover:text-red-600 cursor-pointer p-2 font-bold"
              >
                ✕
              </button>
            </div>
          );
        })}
      </div>

      <div className="mt-6 bg-white border border-stone-200 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.12em] text-stone-500 mb-1">
            Complimentary island-wide delivery
          </p>
          <p className="text-2xl font-semibold text-stone-900">
            Total: <span>{formatPrice(totalPrice)}</span>
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => dispatch({ type: "CLEAR" })}
            className="px-4 py-3 border border-stone-300 hover:border-stone-900 cursor-pointer text-xs uppercase tracking-[0.12em] text-stone-700 font-semibold"
          >
            Clear Bag
          </button>

          <Link
            to="/checkout"
            className="px-6 py-3 bg-stone-900 hover:bg-stone-800 text-white text-xs uppercase tracking-[0.14em] font-semibold"
          >
            Proceed to Checkout &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Cart;
