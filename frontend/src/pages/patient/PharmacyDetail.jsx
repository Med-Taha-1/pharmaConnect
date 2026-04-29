import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { pharmacyAPI } from "../../api/pharmacy.api";
import { stockAPI } from "../../api/stock.api";
import { medicamentAPI } from "../../api/medicament.api";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { formatPrice } from "../../utils/helpers";

export default function PharmacyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pharmacy, setPharmacy] = useState(null);
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSugg, setShowSugg] = useState(false);
  const [cart, setCart] = useState([]);
  const suggTimeout = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    Promise.all([pharmacyAPI.getOne(id), stockAPI.getByPharmacy(id)])
      .then(([{ data: ph }, { data: st }]) => {
        setPharmacy(ph.pharmacy || ph);
        setStocks(st.stocks || st.data || st || []);
      })
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    const handle = (e) => { if (!searchRef.current?.contains(e.target)) setShowSugg(false); };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  const handleSearch = (e) => {
    const val = e.target.value;
    setSearch(val);
    clearTimeout(suggTimeout.current);
    if (val.length < 2) { setSuggestions([]); setShowSugg(false); return; }
    suggTimeout.current = setTimeout(async () => {
      try {
        const res = await medicamentAPI.search(val);
        // filter to only those in this pharmacy's stocks
        const stockNames = new Set(stocks.map(s => s.medicament?.name?.toLowerCase()));
        const filtered = (res.data?.data || []).filter(m => stockNames.has(m.name.toLowerCase()));
        setSuggestions(filtered.length > 0 ? filtered : res.data?.data?.slice(0, 5) || []);
        setShowSugg(true);
      } catch { setSuggestions([]); }
    }, 250);
  };

  const selectSugg = (name) => {
    setSearch(name);
    setShowSugg(false);
    setSuggestions([]);
  };

  if (loading) return <LoadingSpinner />;

  const filtered = stocks.filter((s) =>
    s.medicament?.name?.toLowerCase().includes(search.toLowerCase())
  );

  const addToCart = (stock) => {
    setCart((prev) => {
      const exists = prev.find((c) => c.stockId === stock._id);
      if (exists) return prev.map((c) => c.stockId === stock._id ? { ...c, quantity: c.quantity + 1 } : c);
      return [...prev, { stockId: stock._id, medicamentId: stock.medicament._id, name: stock.medicament.name, price: stock.price, quantity: 1 }];
    });
  };

  const removeFromCart = (stockId) => setCart(prev => prev.filter(c => c.stockId !== stockId));
  const total = cart.reduce((s, c) => s + c.price * c.quantity, 0);

  return (
    <div className="flex-1">
      <div className="max-w-6xl mx-auto px-4 py-6">
        <button onClick={() => navigate(-1)} className="text-sm text-gray-500 hover:text-blue-500 mb-4 flex items-center gap-1">← Retour</button>

        {pharmacy && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6 flex gap-4 items-start">
            <img src={pharmacyAPI.getImage(pharmacy._id)} alt={pharmacy.name}
              className="h-20 w-20 rounded-2xl object-cover bg-gray-100"
              onError={(e) => { e.target.style.display = "none"; }} />
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900">{pharmacy.name}</h1>
              <p className="text-gray-500">{pharmacy.address}</p>
              {pharmacy.phone && <p className="text-gray-500 text-sm">📞 {pharmacy.phone}</p>}
              <span className={`text-xs px-2 py-0.5 rounded-full mt-2 inline-block font-medium ${pharmacy.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                {pharmacy.isActive ? "✅ Ouverte" : "❌ Fermée"}
              </span>
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            {/* Search with autocomplete */}
            <div className="mb-4 relative" ref={searchRef}>
              <div className="flex items-center bg-white rounded-2xl border border-gray-200 px-4 py-3 gap-3" style={{ boxShadow: "0 1px 6px rgba(0,0,0,0.05)" }}>
                <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  className="flex-1 text-sm text-gray-700 placeholder-gray-400 bg-transparent outline-none"
                  placeholder="Rechercher un médicament..."
                  value={search}
                  onChange={handleSearch}
                  onFocus={() => suggestions.length > 0 && setShowSugg(true)}
                />
                {search && <button onClick={() => { setSearch(""); setSuggestions([]); setShowSugg(false); }} className="text-gray-400 hover:text-gray-600">✕</button>}
              </div>
              {showSugg && suggestions.length > 0 && (
                <div className="absolute z-50 w-full mt-1 bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden">
                  {suggestions.map(m => (
                    <button key={m._id} className="w-full text-left px-4 py-2.5 hover:bg-gray-50 flex items-center gap-3 border-b border-gray-50 last:border-0" onClick={() => selectSugg(m.name)}>
                      <span>💊</span>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{m.name}</p>
                        <p className="text-xs text-gray-400">{m.category}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {filtered.length === 0 ? (
                <div className="col-span-2 text-center py-12 text-gray-400">
                  <div className="text-4xl mb-2">💊</div>
                  <p>Aucun médicament trouvé</p>
                </div>
              ) : filtered.map((s) => (
                <div key={s._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-shadow">
                  {s.medicament?.image && (
                    <img src={medicamentAPI.getImage(s.medicament._id)} alt={s.medicament.name}
                      className="h-28 w-full object-contain rounded-xl mb-3 bg-gray-50"
                      onError={(e) => { e.target.style.display = "none"; }} />
                  )}
                  <h3 className="font-bold text-gray-900 mb-0.5">{s.medicament?.name}</h3>
                  <p className="text-xs text-gray-500 mb-1">{s.medicament?.category}</p>
                  {s.medicament?.requiresPrescription && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 mb-2 inline-block">📋 Ordonnance requise</span>
                  )}
                  <p className="text-lg font-bold text-blue-600 mb-3">{formatPrice(s.price)}</p>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-medium ${s.quantity > 0 ? "text-green-600" : "text-red-500"}`}>
                      {s.quantity > 0 ? `✅ ${s.quantity} en stock` : "❌ Rupture"}
                    </span>
                    {s.quantity > 0 && (
                      <button onClick={() => addToCart(s)} className="btn-primary text-xs px-3 py-1.5">
                        + Panier
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cart */}
          <div>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sticky top-24">
              <h2 className="font-bold text-gray-900 mb-4">🛒 Panier ({cart.length})</h2>
              {cart.length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-6">Ajoutez des médicaments<br/>pour passer une commande</p>
              ) : (
                <>
                  <div className="space-y-2 mb-4">
                    {cart.map(c => (
                      <div key={c.stockId} className="flex justify-between items-center text-sm py-2 border-b border-gray-50">
                        <div>
                          <p className="font-medium text-gray-900">{c.name}</p>
                          <p className="text-gray-400 text-xs">× {c.quantity}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{formatPrice(c.price * c.quantity)}</span>
                          <button onClick={() => removeFromCart(c.stockId)} className="text-red-400 hover:text-red-600 text-xs">✕</button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between font-bold text-gray-900 mb-4 pt-2 border-t border-gray-100">
                    <span>Total</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                  <button
                    onClick={() => navigate("/orders/place", { state: { cart, pharmacyId: id } })}
                    className="btn-primary w-full"
                  >
                    Commander →
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
