import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useCurrency } from "../context/CurrencyContext";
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
  const { formatPrice } = useCurrency();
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
      <div className="text-center py-24 bg-white border border-stone-200 p-8">
        <p className="text-2xl font-semibold text-stone-900 mb-4">Your Bag Is Empty</p>
        <Link
          to="/"
          className="inline-block bg-stone-900 hover:bg-stone-800 text-white px-6 py-3 text-xs uppercase tracking-[0.14em] font-semibold"
        >
          Browse Collection &rarr;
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
      <div className="flex items-end justify-between pb-4 border-b border-stone-200 mb-8">
        <div>
          <p className="text-[0.6875rem] uppercase tracking-[0.18em] text-stone-500 font-medium mb-1">
            Order Dispatch
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-stone-900">
            Checkout
          </h1>
        </div>
        <Link to="/cart" className="text-xs uppercase tracking-[0.12em] text-stone-600 hover:text-stone-900 underline">
          ← Back to Bag
        </Link>
      </div>

      {formError && (
        <div className="mb-6 text-sm text-red-700 bg-red-50 border border-red-200 px-4 py-3">
          ⚠️ {formError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="grid lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 space-y-6">
          {/* 1. Delivery Details */}
          <section className="bg-white border border-stone-200 p-6 space-y-4">
            <h2 className="text-sm uppercase tracking-[0.14em] font-semibold text-stone-900 pb-3 border-b border-stone-100">
              1. Delivery Information
            </h2>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="customer-name" className="block text-xs uppercase tracking-[0.1em] font-medium text-stone-700 mb-1.5">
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
                  className="w-full border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-stone-900"
                />
                {fieldErrors.customerName && (
                  <p className="text-red-600 text-xs mt-1">{fieldErrors.customerName}</p>
                )}
              </div>

              <div>
                <label htmlFor="customer-phone" className="block text-xs uppercase tracking-[0.1em] font-medium text-stone-700 mb-1.5">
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
                  className="w-full border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-stone-900"
                />
                {fieldErrors.phone && (
                  <p className="text-red-600 text-xs mt-1">{fieldErrors.phone}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="shipping-address" className="block text-xs uppercase tracking-[0.1em] font-medium text-stone-700 mb-1.5">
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
                className="w-full border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-stone-900"
              />
              {fieldErrors.shippingAddress && (
                <p className="text-red-600 text-xs mt-1">{fieldErrors.shippingAddress}</p>
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="shipping-city" className="block text-xs uppercase tracking-[0.1em] font-medium text-stone-700 mb-1.5">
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
                  className="w-full border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-stone-900"
                />
                {fieldErrors.city && (
                  <p className="text-red-600 text-xs mt-1">{fieldErrors.city}</p>
                )}
              </div>

              <div>
                <label htmlFor="shipping-postal" className="block text-xs uppercase tracking-[0.1em] font-medium text-stone-700 mb-1.5">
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
                  className="w-full border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-stone-900"
                />
              </div>
            </div>

            <div>
              <label htmlFor="order-notes" className="block text-xs uppercase tracking-[0.1em] font-medium text-stone-700 mb-1.5">
                Delivery Notes (optional)
              </label>
              <input
                id="order-notes"
                name="order-notes"
                type="text"
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                placeholder="e.g. Please call upon arrival"
                className="w-full border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-stone-900"
              />
            </div>
          </section>

          {/* 2. Payment Method */}
          <section className="bg-white border border-stone-200 p-6 space-y-4">
            <h2 className="text-sm uppercase tracking-[0.14em] font-semibold text-stone-900 pb-3 border-b border-stone-100">
              2. Payment Method
            </h2>

            <fieldset className="grid sm:grid-cols-2 gap-3">
              <legend className="sr-only">Choose a payment method</legend>

              <label
                className={`flex items-start gap-3 p-4 border cursor-pointer transition-colors ${
                  paymentMethod === "cod"
                    ? "border-stone-900 bg-stone-50"
                    : "border-stone-200 hover:border-stone-400"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                  className="mt-1 accent-stone-900"
                />
                <div>
                  <span className="font-semibold text-stone-900 text-sm block">Cash on Delivery</span>
                  <span className="text-xs text-stone-500">Pay with cash when your order arrives</span>
                </div>
              </label>

              <label
                className={`flex items-start gap-3 p-4 border cursor-pointer transition-colors ${
                  paymentMethod === "card"
                    ? "border-stone-900 bg-stone-50"
                    : "border-stone-200 hover:border-stone-400"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="card"
                  checked={paymentMethod === "card"}
                  onChange={() => setPaymentMethod("card")}
                  className="mt-1 accent-stone-900"
                />
                <div>
                  <span className="font-semibold text-stone-900 text-sm block">Card Payment</span>
                  <span className="text-xs text-stone-500">Visa / Mastercard (Demo Sandbox)</span>
                </div>
              </label>
            </fieldset>

            {paymentMethod === "card" && (
              <div className="mt-4 p-4 bg-[#FAF9F6] border border-stone-200 space-y-4">
                <p className="text-xs text-stone-600 bg-white border border-stone-200 px-3 py-2">
                  🔒 Demo Card Checkout: Only the last 4 digits are saved for your order receipt. Full card numbers and CVV are never stored.
                </p>

                <div>
                  <label htmlFor="cc-name" className="block text-xs uppercase tracking-[0.1em] font-medium text-stone-700 mb-1.5">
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
                    className="w-full border border-stone-300 px-3.5 py-2.5 bg-white text-sm focus:outline-none focus:border-stone-900"
                  />
                  {fieldErrors.cardHolder && (
                    <p className="text-red-600 text-xs mt-1">{fieldErrors.cardHolder}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="cc-number" className="block text-xs uppercase tracking-[0.1em] font-medium text-stone-700 mb-1.5">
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
                    className="w-full border border-stone-300 px-3.5 py-2.5 bg-white font-mono text-sm focus:outline-none focus:border-stone-900"
                  />
                  {fieldErrors.cardNumber && (
                    <p className="text-red-600 text-xs mt-1">{fieldErrors.cardNumber}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="cc-exp" className="block text-xs uppercase tracking-[0.1em] font-medium text-stone-700">
                      Expiry Date *
                    </label>
                    <span id="exp-hint" className="block text-xs text-stone-500 mb-1">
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
                      className="w-full border border-stone-300 px-3.5 py-2.5 bg-white font-mono text-sm focus:outline-none focus:border-stone-900"
                    />
                    {fieldErrors.expiry && (
                      <p className="text-red-600 text-xs mt-1">{fieldErrors.expiry}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="cc-csc" className="block text-xs uppercase tracking-[0.1em] font-medium text-stone-700">
                      Security Code (CVV) *
                    </label>
                    <span id="csc-hint" className="block text-xs text-stone-500 mb-1">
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
                      className="w-full border border-stone-300 px-3.5 py-2.5 bg-white font-mono text-sm focus:outline-none focus:border-stone-900"
                    />
                    {fieldErrors.cvv && (
                      <p className="text-red-600 text-xs mt-1">{fieldErrors.cvv}</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Order Summary */}
        <aside className="bg-white border border-stone-200 p-6 space-y-4 lg:sticky lg:top-28">
          <h2 className="text-sm uppercase tracking-[0.14em] font-semibold text-stone-900 pb-3 border-b border-stone-100">
            Order Summary ({totalItems})
          </h2>

          <div className="divide-y divide-stone-100 max-h-72 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div key={item.id} className="flex items-center gap-3 py-3">
                <img
                  src={item.thumbnail}
                  alt={item.title}
                  className="w-12 h-12 object-contain shrink-0 bg-[#F6F5F1] p-1"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-stone-900 truncate">{item.title}</p>
                  <p className="text-xs text-stone-500">
                    {formatPrice(item.price)} &times; {item.qty}
                  </p>
                </div>
                <p className="text-sm font-semibold text-stone-900">
                  {formatPrice(item.price * item.qty)}
                </p>
              </div>
            ))}
          </div>

          <div className="border-t border-stone-200 pt-4 space-y-2 text-sm">
            <div className="flex justify-between text-stone-600">
              <span>Subtotal</span>
              <span>{formatPrice(totalPrice)}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>Delivery Fee</span>
              <span className="text-emerald-700 font-medium">Complimentary</span>
            </div>
            <div className="flex justify-between text-lg font-semibold text-stone-900 pt-2 border-t border-stone-200">
              <span>Total</span>
              <span>{formatPrice(totalPrice)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 bg-stone-900 hover:bg-stone-800 disabled:bg-stone-300 text-white text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer transition-colors"
          >
            {isSubmitting
              ? "Placing Order..."
              : paymentMethod === "card"
              ? `Pay & Place Order — ${formatPrice(totalPrice)}`
              : `Place Order (COD) — ${formatPrice(totalPrice)}`}
          </button>
        </aside>
      </form>

      <Modal isOpen={Boolean(placedOrder)} onClose={() => navigate("/orders")}>
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.18em] text-emerald-700 font-semibold mb-2">
            Order Confirmed
          </p>
          <h2 className="text-xl font-semibold text-stone-900 mb-1">Thank You for Your Order</h2>
          {placedOrder && (
            <div className="text-left bg-[#FAF9F6] border border-stone-200 p-4 my-4 text-sm space-y-1.5">
              <p className="font-semibold text-stone-900">
                Order #{placedOrder.id} &mdash; {formatPrice(placedOrder.total_price)}
              </p>
              <p className="text-stone-700">
                <span className="font-medium">Recipient:</span> {placedOrder.customer_name} ({placedOrder.phone})
              </p>
              <p className="text-stone-700">
                <span className="font-medium">Address:</span> {placedOrder.shipping_address}, {placedOrder.city}
                {placedOrder.postal_code ? ` ${placedOrder.postal_code}` : ""}
              </p>
              <p className="text-stone-700">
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
              className="w-full py-2.5 bg-stone-900 hover:bg-stone-800 text-white text-xs uppercase tracking-[0.14em] cursor-pointer font-semibold"
            >
              View My Orders
            </button>
            <button
              type="button"
              onClick={() => navigate("/")}
              className="w-full py-2.5 border border-stone-300 hover:border-stone-900 text-stone-800 text-xs uppercase tracking-[0.14em] cursor-pointer font-semibold"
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
