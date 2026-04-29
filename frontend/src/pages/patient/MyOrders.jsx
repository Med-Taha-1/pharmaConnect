import { useEffect, useState } from "react";
import { orderAPI } from "../../api/order.api";
import { paraOrderAPI } from "../../api/paraOrder.api";
import OrderCard from "../../components/orders/OrderCard";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { useToast } from "../../hooks/useToast";

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [paraOrders, setParaOrders] = useState([]);
  const [tab, setTab] = useState("pharmacy");
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    Promise.all([
      orderAPI.getMyOrders(),
      paraOrderAPI.getMyOrders()
    ])
      .then(([{ data: o }, { data: p }]) => {
        const ordersData = o?.data || o?.orders || o || [];
        const paraOrdersData = p?.data || p?.orders || p || [];
        setOrders(ordersData);
        setParaOrders(paraOrdersData);
      })
      .catch((err) => {
        console.error("Error loading orders:", err);
        toast.error("Erreur lors du chargement des commandes");
      })
      .finally(() => setLoading(false));
  }, [toast]);

  const cancelOrder = async (id) => {
    try {
      await orderAPI.cancelOrder(id);
      setOrders((prev) => prev.map((o) => o._id === id ? { ...o, status: "cancelled" } : o));
      toast.success("Commande annulée");
    } catch (err) {
      toast.error(err.response?.data?.message || "Impossible d'annuler");
    }
  };

  const cancelParaOrder = async (id) => {
    try {
      await paraOrderAPI.cancelOrder(id);
      setParaOrders((prev) => prev.map((o) => o._id === id ? { ...o, status: "cancelled" } : o));
      toast.success("Commande annulée");
    } catch (err) {
      toast.error(err.response?.data?.message || "Impossible d'annuler");
    }
  };

  const displayed = tab === "pharmacy" ? orders : paraOrders;

  return (
    <div className="flex-1">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Mes commandes</h1>
        
        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setTab("pharmacy")}
            className={`px-4 py-2 rounded-2xl text-sm font-medium transition-colors ${
              tab === "pharmacy" 
                ? "bg-blue-500 text-white" 
                : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
            }`}
          >
            Pharmacie ({orders.length})
          </button>
          <button
            onClick={() => setTab("parashop")}
            className={`px-4 py-2 rounded-2xl text-sm font-medium transition-colors ${
              tab === "parashop" 
                ? "bg-blue-500 text-white" 
                : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
            }`}
          >
            Para Shop ({paraOrders.length})
          </button>
        </div>

        {/* Orders list */}
        {loading ? (
          <LoadingSpinner />
        ) : displayed.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-center py-12">
            <div className="text-5xl mb-4">📦</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Aucune commande</h3>
            <p className="text-gray-500 mb-4">Vous n'avez pas encore passé de commande</p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => window.location.href = "/pharmacies"}
                className="btn-primary text-sm"
              >
                Explorer les pharmacies
              </button>
              <button
                onClick={() => window.location.href = "/parashops"}
                className="btn-secondary text-sm"
              >
                Explorer les para shops
              </button>
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {displayed.map((o) => (
              <OrderCard
                key={o._id}
                order={o}
                type={tab}
                onCancel={tab === "pharmacy" ? cancelOrder : cancelParaOrder}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}