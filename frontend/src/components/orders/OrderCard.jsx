import { Link } from "react-router-dom";
import Badge from "../common/Badge";
import { formatDate, formatPrice } from "../../utils/helpers";

export default function OrderCard({ order }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md transition-all">
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="text-xs text-gray-400 mb-0.5">Commande</p>
          <p className="font-bold text-gray-900 text-sm">#{order._id?.slice(-8).toUpperCase()}</p>
        </div>
        <Badge status={order.status}/>
      </div>
      <div className="space-y-1.5 mb-4">
        <p className="text-sm text-gray-600 flex justify-between">
          <span className="text-gray-400">Pharmacie</span>
          <span className="font-medium">{order.pharmacy?.name || "—"}</span>
        </p>
        <p className="text-sm text-gray-600 flex justify-between">
          <span className="text-gray-400">Date</span>
          <span className="font-medium">{formatDate(order.createdAt)}</span>
        </p>
        <p className="text-sm flex justify-between">
          <span className="text-gray-400">Total</span>
          <span className="font-bold text-gray-900">{formatPrice(order.totalPrice)}</span>
        </p>
      </div>
      <Link to={`/orders/track/${order._id}`} className="btn-primary text-xs w-full justify-center">
        Suivre la commande
      </Link>
    </div>
  );
}
