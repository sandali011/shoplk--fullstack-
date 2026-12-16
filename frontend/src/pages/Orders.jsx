import { Link } from "react-router";
import { API_BASE_URL } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useFetch } from "../hooks/useFetch";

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

  const orders = data?.orders ?? [];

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
        {orders.map((order) => (
          <div key={order.id} className="bg-white rounded-xl shadow p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-gray-100">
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

            <div className="divide-y divide-gray-100 mt-3">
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
          </div>
        ))}
      </div>
    </div>
  );
}

export default Orders;
