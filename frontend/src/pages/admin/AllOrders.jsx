import { useEffect, useState } from "react";
import { orderAPI } from "../../api/order.api";
import { paraOrderAPI } from "../../api/paraOrder.api";
import Badge from "../../components/common/Badge";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { formatPrice, formatDate, safeArray } from "../../utils/helpers";

export default function AllOrders() {
  const [orders, setOrders] = useState([]);
  const [paraOrders, setParaOrders] = useState([]);
  const [tab, setTab] = useState("pharmacy");
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [res1, res2] = await Promise.all([
          orderAPI.getAllOrders(),
          paraOrderAPI.getAllOrders(),
        ]);

        const pharmacyData = res1?.data;
        const paraData = res2?.data;

        setOrders(safeArray(pharmacyData));
        setParaOrders(safeArray(paraData));
      } catch (err) {
        console.error("Orders load error:", err);
        setOrders([]);
        setParaOrders([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const baseList = tab === "pharmacy" ? orders : paraOrders;

  const displayed = (baseList || []).filter((o) => {
    if (filter === "all") return true;
    return o.status === filter;
  });

  return (
    <div className="flex-1">
      <div className="flex-1 p-6 max-w-7xl">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">
          Toutes les commandes
        </h1>

        {/* Tabs */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setTab("pharmacy")}
            className={`px-4 py-2 rounded-2xl text-sm font-medium ${
              tab === "pharmacy"
                ? "bg-blue-500 text-white"
                : "bg-white text-gray-600 border border-gray-200"
            }`}
          >
            Pharmacie ({orders.length})
          </button>

          <button
            onClick={() => setTab("parashop")}
            className={`px-4 py-2 rounded-2xl text-sm font-medium ${
              tab === "parashop"
                ? "bg-blue-500 text-white"
                : "bg-white text-gray-600 border border-gray-200"
            }`}
          >
            Para Shop ({paraOrders.length})
          </button>
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-4 flex-wrap">
          {[
            "all",
            "pending",
            "approved",
            "in_transit",
            "delivered",
            "refused",
            "cancelled",
          ].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-2xl text-sm ${
                filter === s
                  ? "bg-gray-800 text-white"
                  : "bg-white text-gray-600 border border-gray-200"
              }`}
            >
              {s === "all" ? "Toutes" : s}
            </button>
          ))}
        </div>

        {/* Table */}
        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    ID
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Client
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Date
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Total
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Statut
                  </th>
                </tr>
              </thead>

              <tbody>
                {displayed.map((o) => (
                  <tr
                    key={o._id}
                    className="border-b border-gray-50 hover:bg-gray-50"
                  >
                    <td className="py-3 px-4 text-gray-400 text-xs">
                      #{o._id?.slice(-8).toUpperCase()}
                    </td>

                    <td className="py-3 px-4 font-medium">
                      {o.user?.name || "—"}
                    </td>

                    <td className="py-3 px-4 text-gray-500">
                      {formatDate(o.createdAt)}
                    </td>

                    <td className="py-3 px-4">
                      {formatPrice(o.totalPrice)}
                    </td>

                    <td className="py-3 px-4">
                      <Badge status={o.status} />
                    </td>
                  </tr>
                ))}

                {displayed.length === 0 && (
                  <tr>
                    <td
                      colSpan="5"
                      className="text-center py-6 text-gray-400"
                    >
                      Aucune commande trouvée
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}