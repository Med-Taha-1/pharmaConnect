import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { parashopAPI } from "../../api/parashop.api";
import { paraStockAPI } from "../../api/paraStock.api";
import { paraOrderAPI } from "../../api/paraOrder.api";
import ProductCard from "../../components/parashop/ProductCard";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { useToast } from "../../hooks/useToast";
import { useAuth } from "../../context/AuthContext";
import { formatPrice } from "../../utils/helpers";

export default function ParaShopDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();

  const [shop, setShop] = useState(null);
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [address, setAddress] = useState("");
  const [ordering, setOrdering] = useState(false);
  const [debug, setDebug] = useState(false);

  // ✅ ADD TO CART
  const addToCart = (product, stock) => {
    setCart((prev) => {
      const exists = prev.find((c) => c.productId === product._id);

      if (exists) {
        return prev.map((c) =>
          c.productId === product._id
            ? { ...c, quantity: c.quantity + 1 }
            : c
        );
      }

      return [
        ...prev,
        {
          productId: product._id,
          name: product.name,
          price: stock.price,
          quantity: 1,
        },
      ];
    });

    toast.success(`${product.name} ajouté au panier`);
  };

  // ✅ PLACE ORDER
  const placeOrder = async () => {
    if (!address) {
      toast.error("Entrez votre adresse");
      return;
    }

    setOrdering(true);

    try {
      const total = cart.reduce(
        (sum, c) => sum + c.price * c.quantity,
        0
      );

      await paraOrderAPI.placeOrder({
        paraShop: id,
        items: cart.map((c) => ({
          product: c.productId,
          quantity: c.quantity,
          price: c.price,
        })),
        totalPrice: total,
        deliveryAddress: address,
      });

      toast.success("Commande passée !");
      setCart([]);
      navigate("/orders");
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur");
    } finally {
      setOrdering(false);
    }
  };

  // ✅ FETCH DATA WITH BULLETPROOF EXTRACTION
  useEffect(() => {
    console.log("🔍 ParaShopDetail loading - Shop ID:", id);
    setLoading(true);
    
    Promise.all([
      parashopAPI.getOne(id),
      paraStockAPI.getByShop(id),
    ])
      .then(([shopRes, stockRes]) => {
        console.log("✅ API Responses received");
        console.log("📦 Raw shopRes:", shopRes);
        console.log("📦 Raw stockRes:", stockRes);

        // Extract shop data - handle Axios wrapper
        const shopData = shopRes?.data || shopRes;
        console.log("🏪 Shop data:", shopData);
        setShop(shopData);

        // Extract stocks with multiple fallbacks
        console.log("🔍 Extracting stocks...");
        console.log("   stockRes.data =", stockRes?.data);
        
        let finalStocksArray = [];
        const responseData = stockRes?.data;
        
        // Try first: response.data is the array directly
        if (Array.isArray(responseData)) {
          console.log("✅ Path 1: Direct array");
          finalStocksArray = responseData;
        }
        // Try second: response.data.data is the array (Axios wrapped our {count, data} response)
        else if (responseData?.data && Array.isArray(responseData.data)) {
          console.log("✅ Path 2: response.data.data is array");
          finalStocksArray = responseData.data;
        }
        // Try third: response.data.stocks is the array
        else if (responseData?.stocks && Array.isArray(responseData.stocks)) {
          console.log("✅ Path 3: response.data.stocks is array");
          finalStocksArray = responseData.stocks;
        }
        // Fallback: empty array
        else {
          console.warn("⚠️ No array found - using empty array");
          console.warn("   responseData structure:", responseData);
          finalStocksArray = [];
        }

        console.log("📊 Stocks extracted count:", finalStocksArray.length);

        // Filter and validate each stock
        const validStocks = finalStocksArray.filter(s => {
          if (!s) {
            console.warn("⚠️ Null stock item");
            return false;
          }
          if (!s.product) {
            console.warn("⚠️ Stock without product details:", s._id);
            return false;
          }
          console.log("✅ Valid stock:", s.product?.name, "- Qty:", s.quantity);
          return true;
        });
        
        console.log("✅ Final valid stocks:", validStocks.length);
        setStocks(validStocks);
      })
      .catch((err) => {
        console.error("❌ API Error:", err.message);
        console.error("❌ Error response:", err.response?.data);
        toast.error("Erreur: " + (err.response?.data?.message || err.message));
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id, toast]);

  // ✅ LOADING
  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="flex-1">
      <div className="max-w-6xl mx-auto px-4 py-6">
        
        {/* BACK BUTTON */}
        <button
          onClick={() => navigate(-1)}
          className="text-sm text-gray-500 mb-4 flex items-center gap-1"
        >
          ← Retour
        </button>

        {/* DEBUG TOGGLE */}
        {user?.role === "admin" && (
          <button
            onClick={() => setDebug(!debug)}
            className="text-xs text-gray-400 mb-2 underline"
          >
            {debug ? "Masquer" : "Afficher"} le mode debug
          </button>
        )}

        {/* DEBUG INFO */}
        {debug && (
          <div className="bg-gray-900 text-white rounded p-3 mb-4 text-xs font-mono overflow-auto max-h-40">
            <div>Shop ID: {id}</div>
            <div>Stocks: {stocks.length}</div>
            <div>First stock: {stocks[0]?._id}</div>
            <div>First product: {stocks[0]?.product?.name}</div>
          </div>
        )}

        {/* SHOP INFO */}
        {shop && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6 flex gap-4">
            <img
              src={parashopAPI.getImage(shop._id)}
              alt={shop.name}
              className="h-20 w-20 rounded-2xl object-cover bg-gray-100"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {shop.name}
              </h1>
              <p className="text-gray-500">{shop.address}</p>
              {shop.phone && <p className="text-gray-500 text-sm">📞 {shop.phone}</p>}
              {shop.email && <p className="text-gray-500 text-sm">📧 {shop.email}</p>}
              {shop.location?.coordinates && (
                <p className="text-gray-500 text-sm">📍 Lat: {shop.location.coordinates[1].toFixed(4)}, Lng: {shop.location.coordinates[0].toFixed(4)}</p>
              )}
              <span className={`text-xs px-2 py-0.5 rounded-full mt-2 inline-block font-medium ${shop.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                {shop.isActive ? "✅ Ouvert" : "❌ Fermé"}
              </span>
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          
          {/* PRODUCTS */}
          <div className="lg:col-span-2">
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Produits disponibles ({stocks.length})</h2>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              
              {/* RENDER PRODUCTS */}
              {Array.isArray(stocks) && stocks.length > 0 ? (
                stocks.map((s) => (
                  <ProductCard
                    key={s._id}
                    product={s.product}
                    stock={s}
                    onAddToCart={user ? addToCart : null}
                  />
                ))
              ) : (
                <div className="col-span-2 py-12 text-center">
                  <p className="text-gray-500 text-lg">📦 Aucun produit disponible</p>
                  <p className="text-gray-400 text-sm mt-1">Ce para shop n'a pas encore de produits. Revenez plus tard.</p>
                </div>
              )}

            </div>
          </div>

          {/* CART OR LOGIN MESSAGE */}
          {!user ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 h-fit sticky top-24">
              <div className="text-center">
                <p className="text-gray-900 font-semibold mb-3">Connectez-vous pour commander</p>
                <p className="text-gray-500 text-sm mb-4">Créez un compte ou connectez-vous pour ajouter des produits au panier et passer une commande.</p>
                <button onClick={() => navigate("/login")} className="btn-primary w-full">
                  Se connecter
                </button>
              </div>
            </div>
          ) : cart.length > 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 h-fit sticky top-24">
              
              <h2 className="font-semibold text-gray-900 mb-4">
                Panier ({cart.length})
              </h2>

              {cart.map((c) => (
                <div
                  key={c.productId}
                  className="flex justify-between text-sm py-2 border-b border-gray-50"
                >
                  <span>
                    {c.name} × {c.quantity}
                  </span>
                  <span className="font-medium">
                    {formatPrice(c.price * c.quantity)}
                  </span>
                </div>
              ))}

              {/* Total */}
              <div className="flex justify-between font-bold text-gray-900 mt-4 pt-4 border-t border-gray-100">
                <span>Total</span>
                <span>{formatPrice(cart.reduce((s, c) => s + c.price * c.quantity, 0))}</span>
              </div>

              <input
                type="text"
                className="input mt-4"
                placeholder="Adresse de livraison"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />

              <button
                onClick={placeOrder}
                disabled={ordering || !address}
                className="btn-primary w-full mt-3"
              >
                {ordering ? "En cours..." : "Passer commande"}
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 h-fit sticky top-24 text-center text-gray-500">
              <p className="text-sm">Panier vide</p>
              <p className="text-xs mt-1">Ajoutez des produits pour commencer</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}