import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Footer from "../../components/common/Footer";
import ChatbotWidget from "../../components/chatbot/ChatbotWidget";

const FEATURED_PRODUCTS = [
  { icon: "💊", name: "BioVits C 1000", category: "Vitamines", price: "12.500 TND", tag: "Bestseller", tagColor: "#d1fae5", tagText: "#065f46" },
  { icon: "🧴", name: "CeraVe Hydratant", category: "Skincare", price: "28.000 TND", tag: "Populaire", tagColor: "#dbeafe", tagText: "#1e40af" },
  { icon: "🌿", name: "Magnésium B6", category: "Compléments", price: "9.800 TND", tag: "Nouveau", tagColor: "#fde8d8", tagText: "#9a3412" },
  { icon: "☀️", name: "Sunscreen SPF50+", category: "Protection", price: "18.500 TND", tag: "Promo", tagColor: "#fef3c7", tagText: "#92400e" },
];

const STATS = [
  { value: "50+", label: "Pharmacies" },
  { value: "200+", label: "Produits" },
  { value: "24/7", label: "Disponible" },
  { value: "100%", label: "Certifié" },
];

// Pill/capsule SVG components for the animation
const FALLING_ITEMS = [
  { type: "capsule", color1: "#ef4444", color2: "#fca5a5", size: 36, left: "8%",  delay: "0s",   dur: "6s"  },
  { type: "round",   color1: "#3b82f6", color2: "#93c5fd", size: 28, left: "16%", delay: "1.2s", dur: "7s"  },
  { type: "oval",    color1: "#f59e0b", color2: "#fcd34d", size: 32, left: "24%", delay: "0.5s", dur: "8s"  },
  { type: "capsule", color1: "#8b5cf6", color2: "#c4b5fd", size: 40, left: "32%", delay: "2s",   dur: "6.5s"},
  { type: "tube",    color1: "#10b981", color2: "#6ee7b7", size: 44, left: "42%", delay: "0.8s", dur: "7.5s"},
  { type: "round",   color1: "#ec4899", color2: "#f9a8d4", size: 24, left: "52%", delay: "1.8s", dur: "6s"  },
  { type: "capsule", color1: "#0ea5e9", color2: "#7dd3fc", size: 38, left: "62%", delay: "0.3s", dur: "8.5s"},
  { type: "oval",    color1: "#f97316", color2: "#fdba74", size: 30, left: "70%", delay: "1.5s", dur: "7s"  },
  { type: "round",   color1: "#14b8a6", color2: "#5eead4", size: 26, left: "79%", delay: "2.5s", dur: "6.5s"},
  { type: "capsule", color1: "#a855f7", color2: "#d8b4fe", size: 42, left: "88%", delay: "0.9s", dur: "7.5s"},
  { type: "tube",    color1: "#ef4444", color2: "#fca5a5", size: 34, left: "4%",  delay: "3s",   dur: "8s"  },
  { type: "round",   color1: "#6366f1", color2: "#a5b4fc", size: 22, left: "47%", delay: "3.5s", dur: "6s"  },
];

function PillSVG({ type, color1, color2, size }) {
  if (type === "capsule") {
    const w = size * 2.2, h = size;
    return (
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <defs>
          <linearGradient id={`cg-${color1}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={color1} />
            <stop offset="100%" stopColor={color2} />
          </linearGradient>
        </defs>
        {/* Left half */}
        <rect x="0" y="0" width={w / 2} height={h} rx={h / 2} ry={h / 2} fill={color1} />
        {/* Right half */}
        <rect x={w / 2} y="0" width={w / 2} height={h} rx={h / 2} ry={h / 2} fill={color2} />
        {/* Shine */}
        <ellipse cx={w * 0.25} cy={h * 0.3} rx={w * 0.1} ry={h * 0.15} fill="rgba(255,255,255,0.35)" />
        <ellipse cx={w * 0.75} cy={h * 0.3} rx={w * 0.1} ry={h * 0.15} fill="rgba(255,255,255,0.25)" />
        {/* Dividing line */}
        <line x1={w / 2} y1="2" x2={w / 2} y2={h - 2} stroke="rgba(0,0,0,0.15)" strokeWidth="1.5" />
      </svg>
    );
  }
  if (type === "round") {
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <radialGradient id={`rg-${color1}`} cx="35%" cy="30%" r="60%">
            <stop offset="0%" stopColor={color2} />
            <stop offset="100%" stopColor={color1} />
          </radialGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={size / 2 - 1} fill={`url(#rg-${color1})`} />
        <ellipse cx={size * 0.38} cy={size * 0.32} rx={size * 0.12} ry={size * 0.08} fill="rgba(255,255,255,0.45)" />
        <circle cx={size / 2} cy={size / 2} r={size / 2 - 1} fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth="1" />
      </svg>
    );
  }
  if (type === "oval") {
    const w = size * 1.6, h = size;
    return (
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <defs>
          <radialGradient id={`og-${color1}`} cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor={color2} />
            <stop offset="100%" stopColor={color1} />
          </radialGradient>
        </defs>
        <ellipse cx={w / 2} cy={h / 2} rx={w / 2 - 1} ry={h / 2 - 1} fill={`url(#og-${color1})`} />
        <ellipse cx={w * 0.35} cy={h * 0.32} rx={w * 0.1} ry={h * 0.1} fill="rgba(255,255,255,0.4)" />
        <ellipse cx={w / 2} cy={h / 2} rx={w / 2 - 1} ry={h / 2 - 1} fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth="1" />
      </svg>
    );
  }
  if (type === "tube") {
    const w = size * 0.55, h = size * 2;
    return (
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <defs>
          <linearGradient id={`tg-${color1}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={color1} />
            <stop offset="50%" stopColor={color2} />
            <stop offset="100%" stopColor={color1} />
          </linearGradient>
        </defs>
        {/* Cap */}
        <rect x={w * 0.1} y="0" width={w * 0.8} height={h * 0.12} rx="3" fill={color1} />
        {/* Body */}
        <rect x="0" y={h * 0.12} width={w} height={h * 0.76} rx="4" fill={`url(#tg-${color1})`} />
        {/* Bottom crimp */}
        <rect x={w * 0.05} y={h * 0.88} width={w * 0.9} height={h * 0.12} rx="3" fill={color1} />
        {/* Shine */}
        <rect x={w * 0.15} y={h * 0.15} width={w * 0.12} height={h * 0.65} rx="3" fill="rgba(255,255,255,0.3)" />
      </svg>
    );
  }
  return null;
}

export default function Home() {
  const { user } = useAuth();

  const roleCards = {
    admin: [
      { icon: "⚙️", title: "Dashboard Admin", desc: "Gérez les utilisateurs, pharmacies et para shops.", link: "/admin", color: "teal" },
      { icon: "👥", title: "Utilisateurs", desc: "Consultez et gérez tous les comptes utilisateurs.", link: "/admin/users", color: "peach" },
      { icon: "🏥", title: "Pharmacies", desc: "Supervisez toutes les pharmacies enregistrées.", link: "/admin/pharmacies", color: "teal" },
    ],
    pharmacist: [
      { icon: "📊", title: "Dashboard", desc: "Aperçu de vos commandes et alertes stock.", link: "/pharmacist/dashboard", color: "teal" },
      { icon: "📦", title: "Stock", desc: "Gérez votre inventaire de médicaments.", link: "/pharmacist/stock", color: "peach" },
      { icon: "🛒", title: "Commandes", desc: "Traitez les commandes de vos patients.", link: "/pharmacist/orders", color: "teal" },
    ],
    parashop_manager: [
      { icon: "📊", title: "Dashboard", desc: "Aperçu de vos ventes et produits.", link: "/parashop/dashboard", color: "teal" },
      { icon: "�", title: "Inventaire", desc: "Gérez votre inventaire de produits.", link: "/parashop/stock", color: "peach" },
      { icon: "🛒", title: "Commandes", desc: "Traitez les commandes clients.", link: "/parashop/orders", color: "teal" },
    ],
    user: null,
  };

  const isUser = !user || user.role === "user";
  const roleSpecificCards = user ? roleCards[user.role] : null;

  return (
    <div className="flex-1 flex flex-col">
      <main className="flex-1">

        {/* ── HERO ── */}
        <section className="relative overflow-hidden" style={{ minHeight: "420px" }}>
          <div className="absolute inset-0" style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1576602976047-174e57a47881?w=1600&q=80')`,
            backgroundSize: "cover", backgroundPosition: "center",
          }} />
          <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, rgba(37,99,235,0.88) 0%, rgba(30,58,138,0.80) 40%, rgba(94,196,168,0.75) 100%)" }} />
          <div className="absolute top-8 right-12 w-32 h-32 rounded-full opacity-10 bg-white" />
          <div className="absolute bottom-4 left-8 w-20 h-20 rounded-full opacity-10 bg-white" />

          <div className="relative max-w-5xl mx-auto px-4 py-16">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium text-white mb-6"
              style={{ background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.25)", backdropFilter: "blur(8px)" }}>
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              Plateforme pharmaceutique tunisienne
            </div>

            {user ? (
              <>
                <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">Bonjour, {user.name} 👋</h1>
                <p className="text-blue-100 text-lg mb-8">Que souhaitez-vous faire aujourd'hui ?</p>
              </>
            ) : (
              <>
                <h1 className="text-4xl md:text-5xl font-bold text-white mb-3 leading-tight">
                  Votre santé,<br /><span style={{ color: "#a8e4d0" }}>notre priorité</span>
                </h1>
                <p className="text-blue-100 text-lg mb-8 max-w-xl">
                  Trouvez les pharmacies près de chez vous, explorez les produits de parapharmacie et gérez vos commandes en ligne.
                </p>
                <div className="flex gap-3 flex-wrap">
                  <Link to="/pharmacies" className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl font-semibold text-sm text-white transition-all hover:-translate-y-0.5"
                    style={{ background: "#5ec4a8", boxShadow: "0 8px 24px rgba(94,196,168,0.4)" }}>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                    Trouver une pharmacie
                  </Link>
                  <Link to="/register" className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl font-semibold text-sm transition-all hover:-translate-y-0.5"
                    style={{ background: "rgba(255,255,255,0.15)", color: "white", border: "1px solid rgba(255,255,255,0.3)", backdropFilter: "blur(8px)" }}>
                    Créer un compte gratuit
                  </Link>
                </div>
              </>
            )}

            <div className="mt-10 flex items-center bg-white rounded-2xl px-5 py-3.5 gap-3 max-w-2xl"
              style={{ boxShadow: "0 8px 32px rgba(0,0,0,0.20)" }}>
              <svg className="w-5 h-5 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input className="flex-1 text-sm text-gray-700 placeholder-gray-400 bg-transparent outline-none"
                placeholder="Rechercher un médicament, une pharmacie, un produit..." />
              <button className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white flex-shrink-0"
                style={{ background: "linear-gradient(135deg,#3b82f6,#2563eb)" }}>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                Rechercher
              </button>
            </div>
          </div>
        </section>

        {/* ── STATS BAR ── */}
        <section className="bg-white border-b border-gray-100">
          <div className="max-w-5xl mx-auto px-4 py-5">
            <div className="grid grid-cols-4 gap-4">
              {STATS.map(s => (
                <div key={s.label} className="text-center">
                  <p className="text-2xl font-bold" style={{ color: "#3b82f6" }}>{s.value}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── ROLE CARDS ── */}
        {roleSpecificCards && (
          <section className="px-4 py-8 max-w-5xl mx-auto">
            <div className="text-center mb-6">
              <span className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold text-blue-600 bg-blue-50 mb-2">Accès rapide</span>
              <h2 className="text-xl font-bold text-gray-900">Que voulez-vous faire ?</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-5">
              {roleSpecificCards.map((item) => (
                <div key={item.title} className={item.color === "teal" ? "card-teal" : "card-peach"}>
                  <div className="text-3xl mb-3">{item.icon}</div>
                  <h3 className="font-bold text-gray-900 text-lg mb-1">{item.title}</h3>
                  <p className="text-gray-600 text-sm mb-4 leading-relaxed">{item.desc}</p>
                  <Link to={item.link} className="btn-primary inline-flex">Accéder</Link>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── TWO MAIN CARDS ── */}
        {isUser && (
          <section className="px-4 py-8 max-w-5xl mx-auto">
            <div className="grid md:grid-cols-2 gap-5">
              {/* Pharmacy card */}
              <div className="card-teal relative overflow-hidden" style={{ minHeight: "280px" }}>
                <div className="absolute top-4 right-4 w-20 h-20 flex items-center justify-center">
                  <div className="w-14 h-14 rounded-full flex items-center justify-center"
                    style={{ background: "linear-gradient(135deg,#3b82f6,#2563eb)", boxShadow: "0 8px 24px rgba(59,130,246,0.4)" }}>
                    <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                    </svg>
                  </div>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-1 pr-24">Pharmacy<br />& Map</h2>
                <div className="mt-4 flex items-start gap-4">
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800 text-sm">Find nearby<br />pharmacies</p>
                    <p className="text-gray-500 text-xs mt-0.5">24/7 locations</p>
                    <Link to="/pharmacies" className="btn-primary mt-4 inline-flex text-xs px-4 py-2">Explore Map</Link>
                  </div>
                  <div className="w-28 h-24 rounded-2xl overflow-hidden border-2 border-white/60 shadow-md flex-shrink-0"
                    style={{ background: "linear-gradient(135deg,#e8f4fd,#d4ebf8)" }}>
                    <svg viewBox="0 0 120 96" className="w-full h-full opacity-60">
                      <rect width="120" height="96" fill="#e8f4fd" />
                      <line x1="30" y1="0" x2="30" y2="96" stroke="#c5dff5" strokeWidth="2" />
                      <line x1="60" y1="0" x2="60" y2="96" stroke="#c5dff5" strokeWidth="2" />
                      <line x1="90" y1="0" x2="90" y2="96" stroke="#c5dff5" strokeWidth="2" />
                      <line x1="0" y1="30" x2="120" y2="30" stroke="#c5dff5" strokeWidth="2" />
                      <line x1="0" y1="60" x2="120" y2="60" stroke="#c5dff5" strokeWidth="2" />
                      <circle cx="45" cy="45" r="5" fill="#3b82f6" />
                      <circle cx="75" cy="30" r="5" fill="#3b82f6" />
                      <circle cx="30" cy="65" r="5" fill="#3b82f6" />
                      <circle cx="90" cy="60" r="5" fill="#3b82f6" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Parapharmacy card */}
              <div className="card-peach relative overflow-hidden" style={{ minHeight: "280px" }}>
                <div className="absolute top-3 right-3 w-24 h-24 flex items-center justify-center">
                  <div className="text-5xl" style={{ filter: "drop-shadow(0 4px 12px rgba(232,137,90,0.3))" }}>🛍️</div>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4 pr-24">Parapharmacy<br />Shop</h2>
                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="pill-tag-active">Vitamins</span>
                  <span className="pill-tag">Skincare</span>
                  <span className="pill-tag">Supplements</span>
                </div>
                <div className="grid grid-cols-2 gap-2 mb-4">
                  <div className="bg-white rounded-2xl px-3 py-2 flex items-center gap-2 shadow-sm">
                    <span className="text-xl">💊</span><span className="text-sm font-semibold text-gray-800">BioVits</span>
                  </div>
                  <div className="bg-white rounded-2xl px-3 py-2 flex items-center gap-2 shadow-sm">
                    <span className="text-xl">✨</span><span className="text-sm font-semibold text-gray-800">GlowSerum</span>
                  </div>
                </div>
                <Link to="/parashops" className="btn-peach inline-flex text-xs px-4 py-2">Shop Now</Link>
              </div>
            </div>
          </section>
        )}

        {/* ── FALLING PILLS ANIMATION SECTION ── */}
        {isUser && (
          <section className="relative overflow-hidden py-16" style={{ background: "linear-gradient(180deg, #f0faf6 0%, #eef2ff 50%, #fef3ec 100%)", minHeight: "320px" }}>

            {/* CSS keyframes injected inline */}
            <style>{`
              @keyframes fall {
                0%   { transform: translateY(-120px) rotate(0deg);   opacity: 0; }
                10%  { opacity: 1; }
                90%  { opacity: 0.85; }
                100% { transform: translateY(340px) rotate(360deg);  opacity: 0; }
              }
              @keyframes sway {
                0%,100% { margin-left: 0px; }
                25%      { margin-left: 18px; }
                75%      { margin-left: -18px; }
              }
              .pill-fall {
                position: absolute;
                top: 0;
                animation: fall linear infinite, sway ease-in-out infinite;
                filter: drop-shadow(0 4px 8px rgba(0,0,0,0.18));
              }
            `}</style>

            {/* Falling pills */}
            {FALLING_ITEMS.map((item, i) => (
              <div key={i} className="pill-fall" style={{
                left: item.left,
                animationDuration: `${item.dur}, ${parseFloat(item.dur) * 1.3}s`,
                animationDelay: `${item.delay}, ${item.delay}`,
              }}>
                <PillSVG type={item.type} color1={item.color1} color2={item.color2} size={item.size} />
              </div>
            ))}

            {/* Content overlay */}
            <div className="relative z-10 max-w-5xl mx-auto px-4 text-center">
              <span className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold mb-4"
                style={{ background: "rgba(59,130,246,0.12)", color: "#3b82f6", border: "1px solid rgba(59,130,246,0.2)" }}>
                Parapharmacie
              </span>
              <h2 className="text-3xl font-bold text-gray-900 mb-3">Produits populaires</h2>
              <p className="text-gray-500 mb-10 max-w-md mx-auto text-sm">
                Découvrez notre sélection de vitamines, soins et compléments alimentaires livrés depuis les meilleures parapharmacies.
              </p>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {FEATURED_PRODUCTS.map((p) => (
                  <div key={p.name} className="bg-white/80 rounded-2xl border border-white p-4 hover:shadow-lg transition-all hover:-translate-y-1 cursor-pointer group text-left"
                    style={{ backdropFilter: "blur(12px)" }}>
                    <div className="w-full h-20 rounded-xl flex items-center justify-center mb-3 text-4xl transition-transform group-hover:scale-110"
                      style={{ background: "linear-gradient(135deg,rgba(255,255,255,0.9),rgba(240,250,246,0.9))" }}>
                      {p.icon}
                    </div>
                    <span className="inline-block px-2 py-0.5 rounded-full text-xs font-semibold mb-1.5"
                      style={{ background: p.tagColor, color: p.tagText }}>{p.tag}</span>
                    <p className="text-xs text-gray-400 mb-0.5">{p.category}</p>
                    <h3 className="font-semibold text-gray-900 text-sm leading-tight mb-2">{p.name}</h3>
                    <p className="font-bold text-sm" style={{ color: "#3b82f6" }}>{p.price}</p>
                  </div>
                ))}
              </div>

              <Link to="/parashops" className="inline-flex items-center gap-2 mt-8 px-6 py-3 rounded-2xl font-semibold text-sm text-white"
                style={{ background: "linear-gradient(135deg,#3b82f6,#5ec4a8)", boxShadow: "0 8px 24px rgba(59,130,246,0.3)" }}>
                Voir tous les produits →
              </Link>
            </div>
          </section>
        )}

        {/* ── WHY PHARMACONNECT ── */}
        {!user && (
          <section className="px-4 pb-10 max-w-5xl mx-auto">
            <div className="grid md:grid-cols-3 gap-5 mt-8">
              {[
                { icon: "🗺️", title: "Pharmacies en temps réel", desc: "Localisez les pharmacies ouvertes et consultez les stocks disponibles instantanément.", color: "teal" },
                { icon: "🛍️", title: "Parapharmacie en ligne", desc: "Accédez à des centaines de produits cosmétiques, vitamines et compléments alimentaires.", color: "peach" },
                { icon: "📦", title: "Suivi de commandes", desc: "Passez vos commandes et suivez leur état en temps réel depuis votre espace personnel.", color: "teal" },
              ].map((f) => (
                <div key={f.title} className={f.color === "teal" ? "card-teal" : "card-peach"}>
                  <div className="text-3xl mb-3">{f.icon}</div>
                  <h3 className="font-bold text-gray-900 mb-2">{f.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 text-center py-8 px-6 bg-white rounded-3xl border border-gray-100"
              style={{ boxShadow: "0 2px 20px rgba(0,0,0,0.06)" }}>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Rejoignez PharmaConnect</h3>
              <p className="text-gray-500 text-sm mb-5">Créez votre compte gratuit et accédez à toute la plateforme.</p>
              <div className="flex gap-3 justify-center">
                <Link to="/register" className="btn-primary">Créer un compte</Link>
                <Link to="/login" className="btn-secondary">Se connecter</Link>
              </div>
            </div>
          </section>
        )}

      </main>
      {!user && <Footer />}
      <ChatbotWidget />
    </div>
  );
}