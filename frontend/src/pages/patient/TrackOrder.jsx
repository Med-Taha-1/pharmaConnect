import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { orderAPI } from "../../api/order.api";
import OrderTimeline from "../../components/orders/OrderTimeline";
import Badge from "../../components/common/Badge";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { formatPrice, formatDate } from "../../utils/helpers";

export default function TrackOrder() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderAPI.trackOrder(id)
      .then(({ data }) => {
        setOrder(data.order || data);
      })
      .catch((err) => {
        console.error("Track order error:", err);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner fullScreen />;

  if (!order) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-center max-w-md">
          <p className="text-red-600">Commande introuvable</p>
          <button onClick={() => navigate("/orders")} className="btn-primary mt-4">
            Retour à mes commandes
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <button
          onClick={() => navigate(-1)}
          className="text-sm text-gray-500 mb-4 flex items-center gap-1 hover:text-blue-500"
        >
          ← Retour
        </button>

        <h1 className="text-2xl font-bold text-gray-900 mb-6">Suivi de commande</h1>

        <div className="space-y-4">
          {/* Order header */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-xs text-gray-500">
                  Commande #{order._id?.slice(-8).toUpperCase()}
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  Passée le {formatDate(order.createdAt)}
                </p>
              </div>
              <Badge status={order.status} />
            </div>

            <div className="space-y-2 text-sm">
              <p className="flex items-start gap-2">
                <span className="text-gray-400">📍</span>
                <span className="text-gray-600">{order.deliveryAddress}</span>
              </p>
              <p className="flex items-center gap-2">
                <span className="text-gray-400">💰</span>
                <span className="text-gray-600 font-medium">{formatPrice(order.totalPrice)}</span>
              </p>
              {order.estimatedDelivery && (
                <p className="flex items-center gap-2 text-green-600">
                  <span>🚚</span>
                  <span>Livraison estimée: {formatDate(order.estimatedDelivery)}</span>
                </p>
              )}
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Historique</h2>
            <OrderTimeline statusHistory={order.statusHistory} />
          </div>

          {/* Items */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="font-semibold text-gray-900 mb-3">Articles commandés</h2>
            <div className="space-y-2">
              {order.items?.map((item, i) => (
                <div key={i} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="font-medium text-gray-900">{item.medicament?.name}</p>
                    <p className="text-xs text-gray-500">Quantité: {item.quantity}</p>
                  </div>
                  <p className="font-medium text-gray-900">{formatPrice(item.price * item.quantity)}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Action buttons */}
          {order.status === "pending" && (
            <button
              onClick={async () => {
                if (confirm("Annuler cette commande ?")) {
                  try {
                    await orderAPI.cancelOrder(order._id);
                    window.location.reload();
                  } catch (err) {
                    alert("Impossible d'annuler la commande");
                  }
                }
              }}
              className="btn-danger w-full"
            >
              Annuler la commande
            </button>
          )}
        </div>
      </div>
    </div>
  );
}