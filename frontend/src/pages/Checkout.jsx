import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import Modal from "../components/Modal";

function formatCardNumber(value) {
  const digits = value.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
}

function formatExpiry(value) {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  if (digits.length >= 3) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }
  return digits;
}

function Checkout() {
  const { cart, dispatch, totalPrice, totalItems } = useCart();
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState(user?.username || "");
  const [phone, setPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [orderNotes, setOrderNotes] = useState("");

  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [cardHolder, setCardHolder] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");

  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  if (cart.length === 0 && !placedOrder) {
    return (
      <div className="text-center py-20">
        <p className="text-2xl text-gray-500 mb-4">Your Cart Is Empty 🛒</p>
        <Link to="/" className="text-indigo-600 hover:underline font-semibold">
          Browse Products →
        </Link>
      </div>
    );
  }

  function validateClient() {
    const errors = {};
    if (customerName.trim().length < 2) {
      errors.customerName = "Full name is required";
    }
    if (phone.replace(/\D/g, "").length < 7) {
      errors.phone = "Enter a valid phone number (at least 7 digits)";
    }
    if (shippingAddress.trim().length < 5) {
      errors.shippingAddress = "Enter your full delivery address";
    }
    if (city.trim().length < 2) {
      errors.city = "City is required";
    }

    if (paymentMethod === "card") {
      if (cardHolder.trim().length < 2) {
        errors.cardHolder = "Cardholder name is required";
      }
      const digits = cardNumber.replace(/\D/g, "");
      if (digits.length < 13 || digits.length > 19) {
        errors.cardNumber = "Enter a valid 16-digit card number";
      }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry.trim())) {
        errors.expiry = "Enter expiry as MM/YY";
      }
      if (!/^\d{3,4}$/.test(cvv.trim())) {
        errors.cvv = "Enter a 3 or 4 digit security code";
      }
    }

    return errors;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");

    const errors = validateClient();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormError("Please fix the highlighted fields before placing your order.");
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const payload = {
        items: cart.map((item) => ({
          productId: item.id,
          qty: item.qty,
        })),
        customerName: customerName.trim(),
        phone: phone.trim(),
        shippingAddress: shippingAddress.trim(),
        city: city.trim(),
        postalCode: postalCode.trim(),
        orderNotes: orderNotes.trim(),
        paymentMethod,
      };

      if (paymentMethod === "card") {
        payload.cardDetails = {
          cardHolder: cardHolder.trim(),
          cardNumber: cardNumber.trim(),
          expiry: expiry.trim(),
          cvv: cvv.trim(),
        };
      }

      const data = await apiRequest("/api/orders", {
        method: "POST",
        token,
        body: payload,
      });

      setPlacedOrder(data.order);
      dispatch({ type: "CLEAR" });
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/login", { replace: true, state: { from: "/checkout" } });
        return;
      }
      if (err.errors && Object.keys(err.errors).length > 0) {
        setFieldErrors(err.errors);
      }
      setFormError(err.message || "Failed to place order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Checkout</h1>
        <Link to="/cart" className="text-sm text-indigo-600 hover:underline font-medium">
          ← Back to Cart
        </Link>
      </div>

      {formError && (
        <div className="mb-6 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
          ⚠️ {formError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="grid lg:grid-cols-3 gap-8 items-start">
        {/* Left 2 Columns: Shipping & Payment */}
        <div className="lg:col-span-2 space-y-6">
          {/* 1. Delivery Details */}
          <section className="bg-white rounded-2xl shadow p-6 space-y-4">
            <h2 className="text-xl font-bold text-gray-800">1. Delivery Information</h2>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="customer-name" className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name *
                </label>
                <input
                  id="customer-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  enterKeyHint="next"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Sandali Aloka"
                  className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {fieldErrors.customerName && (
                  <p className="text-red-500 text-xs mt-1">{fieldErrors.customerName}</p>
                )}
              </div>

              <div>
                <label htmlFor="customer-phone" className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number *
                </label>
                <input
                  id="customer-phone"
                  name="tel"
                  type="tel"
                  autoComplete="tel"
                  enterKeyHint="next"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 077 123 4567"
                  className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {fieldErrors.phone && (
                  <p className="text-red-500 text-xs mt-1">{fieldErrors.phone}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="shipping-address" className="block text-sm font-medium text-gray-700 mb-1">
                Street Address *
              </label>
              <textarea
                id="shipping-address"
                name="street-address"
                autoComplete="street-address"
                rows={2}
                required
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="House No, Street Name, Apartment / Lane"
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {fieldErrors.shippingAddress && (
                <p className="text-red-500 text-xs mt-1">{fieldErrors.shippingAddress}</p>
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="shipping-city" className="block text-sm font-medium text-gray-700 mb-1">
                  City *
                </label>
                <input
                  id="shipping-city"
                  name="city"
                  type="text"
                  autoComplete="address-level2"
                  enterKeyHint="next"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Colombo"
                  className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {fieldErrors.city && (
                  <p className="text-red-500 text-xs mt-1">{fieldErrors.city}</p>
                )}
              </div>

              <div>
                <label htmlFor="shipping-postal" className="block text-sm font-medium text-gray-700 mb-1">
                  Postal Code (optional)
                </label>
                <input
                  id="shipping-postal"
                  name="postal-code"
                  type="text"
                  autoComplete="postal-code"
                  enterKeyHint="next"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="e.g. 00100"
                  className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label htmlFor="order-notes" className="block text-sm font-medium text-gray-700 mb-1">
                Delivery Notes (optional)
              </label>
              <input
                id="order-notes"
                name="order-notes"
                type="text"
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                placeholder="e.g. Please call upon arrival"
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </section>

          {/* 2. Payment Method */}
          <section className="bg-white rounded-2xl shadow p-6 space-y-4">
            <h2 className="text-xl font-bold text-gray-800">2. Payment Method</h2>

            <fieldset className="grid sm:grid-cols-2 gap-3">
              <legend className="sr-only">Choose a payment method</legend>

              <label
                className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition ${
                  paymentMethod === "cod"
                    ? "border-indigo-600 bg-indigo-50/40"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                  className="mt-1 accent-indigo-600"
                />
                <div>
                  <span className="font-semibold text-gray-800 block">💵 Cash on Delivery</span>
                  <span className="text-xs text-gray-500">Pay with cash when your order arrives</span>
                </div>
              </label>

              <label
                className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition ${
                  paymentMethod === "card"
                    ? "border-indigo-600 bg-indigo-50/40"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="card"
                  checked={paymentMethod === "card"}
                  onChange={() => setPaymentMethod("card")}
                  className="mt-1 accent-indigo-600"
                />
                <div>
                  <span className="font-semibold text-gray-800 block">💳 Card Payment</span>
                  <span className="text-xs text-gray-500">Visa / Mastercard (Demo Sandbox)</span>
                </div>
              </label>
            </fieldset>

            {paymentMethod === "card" && (
              <div className="mt-4 p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-4">
                <p className="text-xs text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg px-3 py-2">
                  🔒 Demo Card Checkout: Only the last 4 digits are saved for your order receipt. Full card numbers and CVV are never stored.
                </p>

                <div>
                  <label htmlFor="cc-name" className="block text-sm font-medium text-gray-700 mb-1">
                    Name on Card *
                  </label>
                  <input
                    id="cc-name"
                    name="cc-name"
                    type="text"
                    autoComplete="cc-name"
                    enterKeyHint="next"
                    required
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value)}
                    placeholder="Name as printed on card"
                    className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  {fieldErrors.cardHolder && (
                    <p className="text-red-500 text-xs mt-1">{fieldErrors.cardHolder}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="cc-number" className="block text-sm font-medium text-gray-700 mb-1">
                    Card Number *
                  </label>
                  <input
                    id="cc-number"
                    name="cc-number"
                    type="text"
                    inputMode="numeric"
                    autoComplete="cc-number"
                    enterKeyHint="next"
                    maxLength={23}
                    pattern="[\d ]{13,23}"
                    required
                    value={cardNumber}
                    onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                    placeholder="4242 4242 4242 4242"
                    className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 bg-white font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  {fieldErrors.cardNumber && (
                    <p className="text-red-500 text-xs mt-1">{fieldErrors.cardNumber}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="cc-exp" className="block text-sm font-medium text-gray-700">
                      Expiry Date *
                    </label>
                    <span id="exp-hint" className="block text-xs text-gray-500 mb-1">
                      Format: MM/YY
                    </span>
                    <input
                      id="cc-exp"
                      name="cc-exp"
                      type="text"
                      inputMode="numeric"
                      autoComplete="cc-exp"
                      aria-describedby="exp-hint"
                      enterKeyHint="next"
                      maxLength={5}
                      required
                      value={expiry}
                      onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                      placeholder="12/29"
                      className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 bg-white font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    {fieldErrors.expiry && (
                      <p className="text-red-500 text-xs mt-1">{fieldErrors.expiry}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="cc-csc" className="block text-sm font-medium text-gray-700">
                      Security Code (CVV) *
                    </label>
                    <span id="csc-hint" className="block text-xs text-gray-500 mb-1">
                      3 or 4 digits on card
                    </span>
                    <input
                      id="cc-csc"
                      name="cc-csc"
                      type="text"
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      aria-describedby="csc-hint"
                      enterKeyHint="done"
                      maxLength={4}
                      pattern="[0-9]{3,4}"
                      required
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                      placeholder="123"
                      className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 bg-white font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    {fieldErrors.cvv && (
                      <p className="text-red-500 text-xs mt-1">{fieldErrors.cvv}</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Order Summary */}
        <aside className="bg-white rounded-2xl shadow p-6 space-y-4 lg:sticky lg:top-24">
          <h2 className="text-xl font-bold text-gray-800">Order Summary ({totalItems})</h2>

          <div className="divide-y divide-gray-100 max-h-72 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div key={item.id} className="flex items-center gap-3 py-3">
                <img
                  src={item.thumbnail}
                  alt={item.title}
                  className="w-12 h-12 object-contain shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{item.title}</p>
                  <p className="text-xs text-gray-500">
                    ${Number(item.price).toFixed(2)} × {item.qty}
                  </p>
                </div>
                <p className="text-sm font-semibold text-gray-800">
                  ${(item.price * item.qty).toFixed(2)}
                </p>
              </div>
            ))}
          </div>

          <div className="border-t border-gray-100 pt-4 space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>${totalPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Delivery Fee</span>
              <span className="text-emerald-600 font-medium">Free</span>
            </div>
            <div className="flex justify-between text-lg font-bold text-gray-800 pt-2 border-t border-gray-100">
              <span>Total</span>
              <span className="text-indigo-600">${totalPrice.toFixed(2)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white rounded-xl font-semibold cursor-pointer"
          >
            {isSubmitting
              ? "Placing Order..."
              : paymentMethod === "card"
              ? `Pay & Place Order — $${totalPrice.toFixed(2)}`
              : `Place Order (COD) — $${totalPrice.toFixed(2)}`}
          </button>
        </aside>
      </form>

      {/* Order Placed Confirmation Modal */}
      <Modal isOpen={Boolean(placedOrder)} onClose={() => navigate("/orders")}>
        <div className="text-center">
          <p className="text-5xl mb-3">🎉</p>
          <h2 className="text-xl font-bold text-gray-800 mb-1">Order Confirmed!</h2>
          {placedOrder && (
            <div className="text-left bg-gray-50 rounded-xl p-4 my-4 text-sm space-y-1.5">
              <p className="font-bold text-indigo-600">
                Order #{placedOrder.id} — ${Number(placedOrder.total_price).toFixed(2)}
              </p>
              <p className="text-gray-700">
                <span className="font-medium">Recipient:</span> {placedOrder.customer_name} ({placedOrder.phone})
              </p>
              <p className="text-gray-700">
                <span className="font-medium">Address:</span> {placedOrder.shipping_address}, {placedOrder.city}
                {placedOrder.postal_code ? ` ${placedOrder.postal_code}` : ""}
              </p>
              <p className="text-gray-700">
                <span className="font-medium">Payment:</span>{" "}
                {placedOrder.payment_method === "card"
                  ? `Card •••• ${placedOrder.card_last4} (Paid)`
                  : "Cash on Delivery"}
              </p>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => navigate("/orders")}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg cursor-pointer font-semibold"
            >
              View My Orders
            </button>
            <button
              type="button"
              onClick={() => navigate("/")}
              className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg cursor-pointer font-semibold"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default Checkout;
