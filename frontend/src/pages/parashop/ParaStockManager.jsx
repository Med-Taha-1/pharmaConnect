import { useEffect, useState } from "react";
import { paraStockAPI } from "../../api/paraStock.api";
import { paraProductAPI } from "../../api/paraProduct.api";
import { parashopAPI } from "../../api/parashop.api";
import { useAuth } from "../../context/AuthContext";
import Modal from "../../components/common/Modal";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { useToast } from "../../hooks/useToast";
import { formatPrice } from "../../utils/helpers";

const CATEGORIES = ["Cosmétique","Complément alimentaire","Hygiène","Bébé & Maternité","Matériel médical","Bien-être","Solaire","Capillaire","Vétérinaire","Autre"];

export default function ParaStockManager() {
  const { user } = useAuth();
  const toast = useToast();
  const [stocks, setStocks] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [image, setImage] = useState(null);
  const [isNewProduct, setIsNewProduct] = useState(true);
  const [paraShopId, setParaShopId] = useState(user?.paraShop || null);
  const [form, setForm] = useState({ 
    // Stock fields
    product: "", quantity: "", price: "", lowStockThreshold: 10,
    // Product fields
    name: "", category: "Cosmétique", description: "", brand: "", usage: ""
  });

  useEffect(() => {
    const initializeAndLoad = async () => {
      try {
        setLoading(true);
        // Ensure user has a ParaShop
        const res = await parashopAPI.ensureMyShop();
        
        // Update paraShopId from response or user context
        const shopId = res?.data?.shop?._id || user?.paraShop;
        if (shopId) {
          setParaShopId(shopId);
          
          // Load data
          const [{ data: s }, { data: p }] = await Promise.all([
            paraStockAPI.getByShop(shopId),
            paraProductAPI.getAll()
          ]);
          
          // Backend returns { count, data: [...] }
          const stocksData = s?.data || [];
          setStocks(Array.isArray(stocksData) ? stocksData : []);
          
          // Ensure products is always an array
          const productsData = p?.products || p?.data || p || [];
          setProducts(Array.isArray(productsData) ? productsData : []);
        }
      } catch (err) {
        console.error("Initialize error:", err);
        setStocks([]);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    if (user?.paraShop || user?.role === "parashop_manager") {
      initializeAndLoad();
    } else {
      setLoading(false);
    }
  }, []);

  const load = async () => {
    if (!paraShopId) return;
    try {
      const [{ data: s }, { data: p }] = await Promise.all([
        paraStockAPI.getByShop(paraShopId),
        paraProductAPI.getAll()
      ]);
      
      // Backend returns { count, data: [...] }
      const stocksData = s?.data || [];
      setStocks(Array.isArray(stocksData) ? stocksData : []);
      
      // Ensure products is always an array
      const productsData = p?.products || p?.data || p || [];
      setProducts(Array.isArray(productsData) ? productsData : []);
    } catch (err) {
      console.error("Load error:", err);
      setStocks([]);
      setProducts([]);
    }
  };

  const openCreate = () => { 
    setEditing(null);
    setIsNewProduct(true);
    setForm({ product: "", quantity: "", price: "", lowStockThreshold: 10, name: "", category: "Cosmétique", description: "", brand: "", usage: "" });
    setImage(null);
    setModalOpen(true);
  };

  const openEdit = (s) => {
    setEditing(s);
    setIsNewProduct(false);
    setForm({ product: s.product?._id, quantity: s.quantity, price: s.price, lowStockThreshold: s.lowStockThreshold, name: "", category: "Cosmétique", description: "", brand: "", usage: "" });
    setImage(null);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      // Ensure user has a ParaShop before proceeding
      if (!paraShopId) {
        console.warn("⚠️ paraShopId is null");
        toast.error("ParaShop ID manquant. Veuillez rafraîchir la page.");
        return;
      }

      console.log("💾 SAVING STOCK:");
      console.log("   User:", user?.email);
      console.log("   User.paraShop:", user?.paraShop);
      console.log("   Local paraShopId:", paraShopId);

      let productId;

      // Create new product if needed
      if (isNewProduct) {
        if (!form.name.trim()) {
          toast.error("Le nom du produit est obligatoire");
          return;
        }
        const fd = new FormData();
        fd.append("name", form.name);
        fd.append("category", form.category);
        fd.append("description", form.description);
        fd.append("brand", form.brand);
        fd.append("usage", form.usage);
        if (image) fd.append("image", image);
        const res = await paraProductAPI.create(fd);
        productId = res.data._id;
        console.log("✅ New product created:", productId);
      } else {
        productId = form.product;
        console.log("✅ Using existing product:", productId);
      }

      // Validate required fields
      if (!productId) {
        toast.error("Veuillez sélectionner ou créer un produit");
        return;
      }

      if (!form.quantity && form.quantity !== 0) {
        toast.error("La quantité est obligatoire");
        return;
      }

      if (!form.price && form.price !== 0) {
        toast.error("Le prix est obligatoire");
        return;
      }

      // Always add/update stock
      const stockData = {
        product: productId,
        paraShop: paraShopId,
        quantity: parseInt(form.quantity),
        price: parseFloat(form.price),
        lowStockThreshold: parseInt(form.lowStockThreshold) || 10
      };
      
      console.log("📊 Stock data being SENT to backend:", JSON.stringify(stockData, null, 2));
      
      if (editing) {
        console.log("🔄 UPDATING stock:", editing._id);
        await paraStockAPI.update(editing._id, stockData);
      } else {
        console.log("🆕 CREATING new stock");
        const createRes = await paraStockAPI.create(stockData);
        console.log("✅ Stock created successfully:", createRes.data._id);
      }

      toast.success(editing ? "Produit mis à jour" : "Produit ajouté au stock");
      setModalOpen(false);
      
      // Reload the inventory list
      console.log("🔄 Reloading inventory...");
      await load();
      console.log("✅ Inventory reloaded");
    } catch (err) {
      console.error("❌ Save error:", err.message);
      console.error("   Status:", err.response?.status);
      console.error("   Data:", err.response?.data);
      toast.error(err.response?.data?.message || "Erreur lors de l'opération");
    }
  };

  const totalQuantity = stocks.reduce((sum, s) => sum + (s.quantity || 0), 0);
  const lowStockCount = stocks.filter(s => s.isLowStock).length;
  const totalValue = stocks.reduce((sum, s) => sum + ((s.price || 0) * (s.quantity || 0)), 0);

  const stats = [
    { label: "Total produits", value: stocks.length, emoji: "📦", gradient: "linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%)" },
    { label: "Quantité totale", value: totalQuantity, emoji: "🛒", gradient: "linear-gradient(135deg, #4ade80 0%, #10b981 100%)" },
    { label: "Stock bas", value: lowStockCount, emoji: "⚠️", gradient: "linear-gradient(135deg, #ef4444 0%, #ec4899 100%)" },
    { label: "Valeur totale", value: formatPrice(totalValue), emoji: "💰", gradient: "linear-gradient(135deg, #eab308 0%, #f97316 100%)" },
  ];

  return (
    <div className="flex-1 p-6 max-w-7xl mx-auto w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">📊 Stock Para Shop</h1>
        <p className="text-sm text-gray-500 mt-1">Gérez votre inventaire de produits parapharmaceutiques</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((s) => (
          <div 
            key={s.label} 
            className="rounded-2xl p-5 text-white shadow-lg hover:shadow-xl transition transform hover:scale-105"
            style={{ background: s.gradient }}
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-white/80 text-xs font-semibold uppercase tracking-wide">{s.label}</p>
                <p className="text-3xl font-black mt-2">{s.value}</p>
              </div>
              <span className="text-4xl opacity-30">{s.emoji}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Inventory Table */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-900">Inventaire</h2>
        <button onClick={openCreate} className="btn-primary">+ Ajouter produit</button>
      </div>

      {loading ? <LoadingSpinner /> : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left py-3 px-4 font-medium text-gray-600">Produit</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Quantité</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Prix (TND)</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Valeur</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {stocks.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-12 text-gray-400">Aucun produit en stock</td></tr>
              ) : stocks.map((s) => (
                <tr key={s._id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="py-3 px-4 font-medium text-gray-900">{s.product?.name}</td>
                  <td className="py-3 px-4">
                    <span className={s.isLowStock ? "text-orange-600 font-bold" : ""}>{s.quantity}</span>
                    {s.isLowStock && <span className="ml-2 text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded">⚠️ Bas</span>}
                  </td>
                  <td className="py-3 px-4 text-gray-600">{formatPrice(s.price)}</td>
                  <td className="py-3 px-4 font-semibold text-gray-900">{formatPrice((s.price || 0) * (s.quantity || 0))}</td>
                  <td className="py-3 px-4">
                    <button onClick={() => openEdit(s)} className="text-blue-600 hover:underline text-xs mr-3 font-medium">✏️ Modifier</button>
                    <button onClick={async () => { await paraStockAPI.remove(s._id); load(); }} className="text-red-600 hover:underline text-xs font-medium">🗑️ Supprimer</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Modifier le stock" : "Ajouter un produit au stock"}>
        <form onSubmit={handleSave} className="space-y-5">
          
          {/* Toggle: New vs Existing Product */}
          {!editing && (
            <div className="flex gap-3 p-3 bg-gray-50 rounded-lg">
              <label className="flex-1 flex items-center gap-2 cursor-pointer p-2 bg-white rounded-lg border-2" style={{ borderColor: isNewProduct ? "#f97316" : "#e5e7eb" }}>
                <input 
                  type="radio" 
                  checked={isNewProduct} 
                  onChange={() => setIsNewProduct(true)}
                  className="w-4 h-4"
                />
                <span className="font-medium text-sm">📝 Créer un nouveau produit</span>
              </label>
              <label className="flex-1 flex items-center gap-2 cursor-pointer p-2 bg-white rounded-lg border-2" style={{ borderColor: !isNewProduct ? "#3b82f6" : "#e5e7eb" }}>
                <input 
                  type="radio" 
                  checked={!isNewProduct} 
                  onChange={() => setIsNewProduct(false)}
                  className="w-4 h-4"
                />
                <span className="font-medium text-sm">📦 Utiliser produit existant</span>
              </label>
            </div>
          )}

          {/* New Product Section */}
          {isNewProduct && !editing ? (
            <>
              <div>
                <label className="label">📝 Nom du produit *</label>
                <input type="text" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ex: Crème hydratante" required />
              </div>

              <div>
                <label className="label">📄 Catégorie *</label>
                <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>

              <div>
                <label className="label">💬 Description</label>
                <textarea className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Détails du produit..." rows="2" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">🏭 Marque</label>
                  <input type="text" className="input" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} placeholder="Ex: L'Oréal" />
                </div>
                <div>
                  <label className="label">✋ Utilisation</label>
                  <input type="text" className="input" value={form.usage} onChange={(e) => setForm({ ...form, usage: e.target.value })} placeholder="Ex: Quotidien" />
                </div>
              </div>

              <div>
                <label className="label">🖼️ Image (optionnel)</label>
                <input type="file" className="input" accept="image/*" onChange={(e) => setImage(e.target.files?.[0] || null)} />
              </div>
            </>
          ) : (
            <>
              {/* Existing Product Dropdown */}
              {!isNewProduct && !editing && (
                <div>
                  <label className="label">Sélectionner un produit *</label>
                  <select className="input" value={form.product} onChange={(e) => setForm({ ...form, product: e.target.value })} required>
                    <option value="">-- Choisir un produit --</option>
                    {products.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
                  </select>
                </div>
              )}
              
              {/* For editing mode, product is already selected */}
              {editing && (
                <div>
                  <label className="label">Produit</label>
                  <input type="text" className="input" value={form.product} disabled className="bg-gray-100" />
                </div>
              )}
            </>
          )}

          {/* Stock Details - Always Shown */}
          <div className="border-t pt-4">
            <p className="text-sm font-semibold text-gray-700 mb-3">📦 Détails du stock</p>
            
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="label">Quantité *</label>
                <input type="number" className="input" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} placeholder="0" required />
              </div>
              <div>
                <label className="label">Prix (TND) *</label>
                <input type="number" step="0.001" className="input" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="0.000" required />
              </div>
            </div>

            <div>
              <label className="label">Seuil stock bas</label>
              <input type="number" className="input" value={form.lowStockThreshold} onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })} placeholder="10" />
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t">
            <button type="submit" className="btn-primary flex-1">✅ {editing ? "Mettre à jour" : "Ajouter au stock"}</button>
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1">Annuler</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}