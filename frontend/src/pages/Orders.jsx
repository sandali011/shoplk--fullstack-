import { useState } from "react";
import { Link } from "react-router";
import { API_BASE_URL, apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useCurrency } from "../context/CurrencyContext";
import { useFetch } from "../hooks/useFetch";
import Modal from "../components/Modal";

const STATUS_STYLES = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  confirmed: "bg-emerald-50 text-emerald-800 border-emerald-200",
  shipped: "bg-blue-50 text-blue-800 border-blue-200",
  delivered: "bg-stone-100 text-stone-800 border-stone-300",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

function Orders() {
  const { token } = useAuth();
  const { formatPrice } = useCurrency();
  const { data, loading, error } = useFetch(`${API_BASE_URL}/api/orders`, token);

  const [updatedById, setUpdatedById] = useState({});
  const [orderToCancel, setOrderToCancel] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [actionError, setActionError] = useState("");

  const orders = (data?.orders ?? []).map((o) => updatedById[o.id] || o);

  async function handleConfirmCancel() {
    if (!orderToCancel) return;
    setIsCancelling(true);
    setActionError("");

    try {
      const res = await apiRequest(`/api/orders/${orderToCancel.id}/cancel`, {
        method: "POST",
        token,
      });

      setUpdatedById((prev) => ({ ...prev, [res.order.id]: res.order }));
      setOrderToCancel(null);
    } catch (err) {
      setActionError(err.message || "Failed to cancel order");
    } finally {
      setIsCancelling(false);
    }
  }

  if (loading) {
    return (
      <p className="text-center text-stone-500 py-16 text-xs uppercase tracking-[0.14em]">
        Loading your orders...
      </p>
    );
  }

  if (error) {
    return (
      <p className="text-center text-red-600 bg-red-50 border border-red-200 py-6 text-sm">
        ⚠️ {error}
      </p>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="text-center py-24 bg-white border border-stone-200 p-8">
        <p className="text-2xl font-semibold text-stone-900 mb-4">No Orders Placed Yet</p>
        <Link
          to="/"
          className="inline-block bg-stone-900 hover:bg-stone-800 text-white px-6 py-3 text-xs uppercase tracking-[0.14em] font-semibold"
        >
          Start Shopping &rarr;
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="pb-4 border-b border-stone-200 mb-6">
        <p className="text-[0.6875rem] uppercase tracking-[0.18em] text-stone-500 font-medium mb-1">
          Order History
        </p>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-stone-900">
          My Orders
        </h1>
      </div>

      <div className="flex flex-col gap-6">
        {orders.map((order) => {
          const canCancel = ["pending", "confirmed"].includes(order.status);
          return (
            <div key={order.id} className="bg-white border border-stone-200 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-100">
                <div>
                  <h2 className="font-semibold text-stone-900">Order #{order.id}</h2>
                  <p className="text-xs text-stone-500">
                    {new Date(order.created_at).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`text-[0.6875rem] uppercase tracking-[0.12em] font-semibold px-3 py-1 border ${
                      STATUS_STYLES[order.status] || "bg-stone-100 text-stone-700 border-stone-200"
                    }`}
                  >
                    {order.status}
                  </span>
                  <span className="text-lg font-semibold text-stone-900">
                    {formatPrice(order.total_price)}
                  </span>
                </div>
              </div>

              {(order.customer_name || order.shipping_address || order.payment_method) && (
                <div className="grid sm:grid-cols-2 gap-4 bg-[#FAF9F6] border border-stone-200 p-4 my-4 text-sm">
                  <div>
                    <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-stone-400 mb-1">
                      Delivery Details
                    </p>
                    {order.customer_name && (
                      <p className="font-medium text-stone-900">
                        {order.customer_name}
                        {order.phone ? ` · ${order.phone}` : ""}
                      </p>
                    )}
                    {order.shipping_address && (
                      <p className="text-stone-600">
                        {order.shipping_address}
                        {order.city ? `, ${order.city}` : ""}
                        {order.postal_code ? ` ${order.postal_code}` : ""}
                      </p>
                    )}
                    {order.order_notes && (
                      <p className="text-xs text-stone-500 mt-1">Note: {order.order_notes}</p>
                    )}
                  </div>

                  <div>
                    <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-stone-400 mb-1">
                      Payment
                    </p>
                    <p className="font-medium text-stone-900">
                      {order.payment_method === "card"
                        ? `Card Payment${order.card_last4 ? ` (•••• ${order.card_last4})` : ""}`
                        : "Cash on Delivery"}
                    </p>
                    <p className="text-xs text-stone-500 capitalize">
                      Payment Status: <span className="font-medium">{order.payment_status || "pending"}</span>
                    </p>
                  </div>
                </div>
              )}

              <div className="divide-y divide-stone-100 mt-2">
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-center gap-4 py-3">
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      className="w-12 h-12 object-contain bg-[#F6F5F1] p-1"
                    />
                    <div className="flex-1">
                      <Link
                        to={`/products/${item.product_id}`}
                        className="font-medium text-stone-900 hover:underline"
                      >
                        {item.title}
                      </Link>
                      <p className="text-sm text-stone-500">
                        {formatPrice(item.unit_price)} &times; {item.qty}
                      </p>
                    </div>
                    <p className="font-semibold text-stone-900">
                      {formatPrice(Number(item.unit_price) * item.qty)}
                    </p>
                  </div>
                ))}
              </div>

              {canCancel && (
                <div className="pt-4 mt-2 border-t border-stone-100 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setActionError("");
                      setOrderToCancel(order);
                    }}
                    className="text-xs uppercase tracking-[0.12em] text-red-600 hover:bg-red-50 border border-red-200 px-4 py-2 font-semibold cursor-pointer"
                  >
                    Cancel Order
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <Modal
        isOpen={Boolean(orderToCancel)}
        onClose={() => {
          if (!isCancelling) setOrderToCancel(null);
        }}
      >
        <h2 className="text-xl font-semibold text-stone-900 mb-2">
          Cancel Order #{orderToCancel?.id}?
        </h2>
        <p className="text-sm text-stone-600 mb-4">
          Are you sure you want to cancel this order? Ordered item stock will be automatically restored.
        </p>

        {actionError && (
          <p className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 px-3 py-2">
            ⚠️ {actionError}
          </p>
        )}

        <div className="flex gap-3 justify-end">
          <button
            type="button"
            disabled={isCancelling}
            onClick={() => setOrderToCancel(null)}
            className="px-4 py-2 border border-stone-300 hover:border-stone-900 text-xs uppercase tracking-[0.12em] font-semibold cursor-pointer"
          >
            Keep Order
          </button>
          <button
            type="button"
            disabled={isCancelling}
            onClick={handleConfirmCancel}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white text-xs uppercase tracking-[0.12em] cursor-pointer font-semibold"
          >
            {isCancelling ? "Cancelling..." : "Yes, Cancel Order"}
          </button>
        </div>
      </Modal>
    </div>
  );
}

export default Orders;
