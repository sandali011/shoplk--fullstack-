import { useState } from "react";
import { Link } from "react-router";
import { API_BASE_URL, apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useFetch } from "../hooks/useFetch";
import Modal from "../components/Modal";

const STATUS_STYLES = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-green-100 text-green-800",
  shipped: "bg-blue-100 text-blue-800",
  delivered: "bg-indigo-100 text-indigo-800",
  cancelled: "bg-red-100 text-red-800",
};

function Orders() {
  const { token } = useAuth();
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
    return <p className="text-center text-gray-500 py-10">Loading your orders...</p>;
  }

  if (error) {
    return (
      <p className="text-center text-red-500 bg-red-50 rounded-lg py-6">
        ⚠️ {error}
      </p>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-2xl text-gray-500 mb-4">You haven&apos;t placed any orders yet 📦</p>
        <Link to="/" className="text-indigo-600 hover:underline font-semibold">
          Start Shopping →
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">My Orders</h1>

      <div className="flex flex-col gap-6">
        {orders.map((order) => {
          const canCancel = ["pending", "confirmed"].includes(order.status);
          return (
            <div key={order.id} className="bg-white rounded-xl shadow p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-100">
                <div>
                  <h2 className="font-bold text-gray-800">Order #{order.id}</h2>
                  <p className="text-xs text-gray-500">
                    {new Date(order.created_at).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`text-xs font-semibold px-3 py-1 rounded-full capitalize ${
                      STATUS_STYLES[order.status] || "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {order.status}
                  </span>
                  <span className="text-lg font-bold text-indigo-600">
                    ${Number(order.total_price).toFixed(2)}
                  </span>
                </div>
              </div>

              {(order.customer_name || order.shipping_address || order.payment_method) && (
                <div className="grid sm:grid-cols-2 gap-4 bg-gray-50 rounded-lg p-4 my-4 text-sm">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-1">
                      Delivery Details
                    </p>
                    {order.customer_name && (
                      <p className="font-medium text-gray-800">
                        {order.customer_name}
                        {order.phone ? ` · ${order.phone}` : ""}
                      </p>
                    )}
                    {order.shipping_address && (
                      <p className="text-gray-600">
                        {order.shipping_address}
                        {order.city ? `, ${order.city}` : ""}
                        {order.postal_code ? ` ${order.postal_code}` : ""}
                      </p>
                    )}
                    {order.order_notes && (
                      <p className="text-xs text-gray-500 mt-1">Note: {order.order_notes}</p>
                    )}
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-1">
                      Payment
                    </p>
                    <p className="font-medium text-gray-800">
                      {order.payment_method === "card"
                        ? `💳 Card Payment${order.card_last4 ? ` (•••• ${order.card_last4})` : ""}`
                        : "💵 Cash on Delivery"}
                    </p>
                    <p className="text-xs text-gray-500 capitalize">
                      Payment Status: <span className="font-medium">{order.payment_status || "pending"}</span>
                    </p>
                  </div>
                </div>
              )}

              <div className="divide-y divide-gray-100 mt-2">
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-center gap-4 py-3">
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      className="w-12 h-12 object-contain"
                    />
                    <div className="flex-1">
                      <Link
                        to={`/products/${item.product_id}`}
                        className="font-medium text-gray-800 hover:text-indigo-600"
                      >
                        {item.title}
                      </Link>
                      <p className="text-sm text-gray-500">
                        ${Number(item.unit_price).toFixed(2)} × {item.qty}
                      </p>
                    </div>
                    <p className="font-semibold text-gray-800">
                      ${(Number(item.unit_price) * item.qty).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>

              {canCancel && (
                <div className="pt-4 mt-2 border-t border-gray-100 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setActionError("");
                      setOrderToCancel(order);
                    }}
                    className="text-sm text-red-600 hover:bg-red-50 border border-red-200 px-4 py-1.5 rounded-lg font-medium cursor-pointer"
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
        <h2 className="text-xl font-bold text-gray-800 mb-2">
          Cancel Order #{orderToCancel?.id}?
        </h2>
        <p className="text-sm text-gray-600 mb-4">
          Are you sure you want to cancel this order? Ordered item stock will be automatically restored.
        </p>

        {actionError && (
          <p className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            ⚠️ {actionError}
          </p>
        )}

        <div className="flex gap-3 justify-end">
          <button
            type="button"
            disabled={isCancelling}
            onClick={() => setOrderToCancel(null)}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg cursor-pointer"
          >
            Keep Order
          </button>
          <button
            type="button"
            disabled={isCancelling}
            onClick={handleConfirmCancel}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white rounded-lg cursor-pointer font-semibold"
          >
            {isCancelling ? "Cancelling..." : "Yes, Cancel Order"}
          </button>
        </div>
      </Modal>
    </div>
  );
}

export default Orders;
