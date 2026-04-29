import { useEffect, useState, useRef } from "react";
import { pharmacyAPI } from "../../api/pharmacy.api";
import PharmacyMap from "../../components/map/PharmacyMap";
import PharmacyCard from "../../components/pharmacy/PharmacyCard";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import ChatbotWidget from "../../components/chatbot/ChatbotWidget";
import { useGeolocation } from "../../hooks/useGeolocation";

export default function PharmacyMapPage() {
  const [pharmacies, setPharmacies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selected, setSelected] = useState(null);
  const { location } = useGeolocation();
  const suggTimeout = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    pharmacyAPI.getAll()
      .then(({ data }) => { const r = data?.pharmacies ?? data?.data ?? data; setPharmacies(Array.isArray(r) ? r : []); })
      .catch(() => setPharmacies([]))
      .finally(() => setLoading(false));
  }, []);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handle = (e) => { if (!searchRef.current?.contains(e.target)) setShowSuggestions(false); };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  // Debounced autocomplete
  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearch(val);
    setSelected(null);
    clearTimeout(suggTimeout.current);
    if (val.length < 2) { setSuggestions([]); setShowSuggestions(false); return; }
    suggTimeout.current = setTimeout(async () => {
      try {
        const res = await pharmacyAPI.search(val);
        setSuggestions(res.data?.data || []);
        setShowSuggestions(true);
      } catch {
        setSuggestions([]);
      }
    }, 250);
  };

  const handleSelect = (pharm) => {
    setSearch(pharm.name);
    setSelected(pharm);
    setShowSuggestions(false);
  };

  const filtered = selected
    ? [selected]
    : pharmacies.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.address.toLowerCase().includes(search.toLowerCase())
      );

  const mapCenter = selected
    ? [selected.location.coordinates[1], selected.location.coordinates[0]]
    : location
    ? [location.lat, location.lng]
    : [36.8065, 10.1815];

  return (
    <div className="flex-1 px-4 py-6 max-w-7xl mx-auto w-full">
      <div className="mb-6">
        <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold mb-2" style={{ background: "#d4f0e8", color: "#0d6e56" }}>Pharmacy & Map</span>
        <h1 className="text-2xl font-bold text-gray-900">Trouvez une pharmacie</h1>
        <p className="text-gray-500 text-sm mt-1">Pharmacies disponibles près de vous — 24/7</p>
      </div>

      {/* Search with autocomplete */}
      <div className="mb-5 relative max-w-lg" ref={searchRef}>
        <div className="flex items-center bg-white rounded-2xl border border-gray-200 px-4 py-3 gap-3" style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)" }}>
          <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            className="flex-1 text-sm text-gray-700 placeholder-gray-400 bg-transparent outline-none"
            placeholder="Rechercher une pharmacie par nom ou adresse..."
            value={search}
            onChange={handleSearchChange}
            onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
          />
          {search && (
            <button onClick={() => { setSearch(""); setSelected(null); setSuggestions([]); setShowSuggestions(false); }} className="text-gray-400 hover:text-gray-600">✕</button>
          )}
        </div>

        {/* Suggestions dropdown */}
        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute z-50 w-full mt-1 bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden">
            {suggestions.map((p) => (
              <button
                key={p._id}
                className="w-full text-left px-4 py-3 hover:bg-gray-50 flex items-start gap-3 border-b border-gray-50 last:border-0"
                onClick={() => handleSelect(p)}
              >
                <span className="text-green-600 mt-0.5">📍</span>
                <div>
                  <p className="text-sm font-semibold text-gray-900">{p.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{p.address}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <div className="rounded-3xl overflow-hidden border border-gray-100" style={{ height: "520px", boxShadow: "0 4px 24px rgba(0,0,0,0.08)" }}>
            {loading ? <LoadingSpinner /> : <PharmacyMap pharmacies={filtered} center={mapCenter} zoom={selected ? 15 : 13} />}
          </div>
        </div>
        <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
          {loading ? <LoadingSpinner /> : filtered.length === 0
            ? <div className="text-center py-12 text-gray-400"><div className="text-4xl mb-3">🗺️</div><p className="text-sm">Aucune pharmacie trouvée</p></div>
            : filtered.map(p => <PharmacyCard key={p._id} pharmacy={p} />)
          }
        </div>
      </div>
      <ChatbotWidget />
    </div>
  );
}
