import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { orderAPI } from "../../api/order.api";
import { useToast } from "../../hooks/useToast";
import { formatPrice } from "../../utils/helpers";

export default function PlaceOrder() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const { cart = [], pharmacyId } = state || {};
  const [address, setAddress] = useState("");
  const [ordonnance, setOrdonnance] = useState(null);
  const [loading, setLoading] = useState(false);

  const total = cart.reduce((sum, c) => sum + c.price * c.quantity, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData();
    formData.append("pharmacy", pharmacyId);
    formData.append("deliveryAddress", address);
    formData.append("items", JSON.stringify(
      cart.map((c) => ({ medicament: c.medicamentId, quantity: c.quantity, price: c.price }))
    ));
    formData.append("totalPrice", total);
    if (ordonnance) formData.append("ordonnance", ordonnance);
    try {
      await orderAPI.placeOrder(formData);
      toast.success("Commande passée !");
      navigate("/orders");
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <button onClick={() => navigate(-1)} className="text-sm text-gray-500 mb-4 flex items-center gap-1">← Retour</button>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Passer une commande</h1>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
          <h2 className="font-semibold text-gray-900 mb-3">Récapitulatif</h2>
          {cart.map((c) => (
            <div key={c.stockId} className="flex justify-between text-sm py-2 border-b border-gray-50">
              <span>{c.name} × {c.quantity}</span>
              <span className="font-medium">{formatPrice(c.price * c.quantity)}</span>
            </div>
          ))}
          <div className="flex justify-between font-bold text-gray-900 mt-3">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Adresse de livraison</label>
              <input type="text" className="input" placeholder="Votre adresse complète"
                value={address} onChange={(e) => setAddress(e.target.value)} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ordonnance (optionnel)</label>
              <input type="file" accept="image/*,.pdf"
                onChange={(e) => setOrdonnance(e.target.files[0])}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-2xl file:border-0 file:bg-blue-50 file:text-blue-600" />
            </div>
            <button type="submit" disabled={loading || !cart.length} className="btn-primary w-full">
              {loading ? "Envoi..." : "Confirmer la commande"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}