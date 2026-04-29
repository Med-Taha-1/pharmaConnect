import { Link, useNavigate, NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useState, useRef, useEffect } from "react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  // ✅ CLICK OUTSIDE FIX
  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const isLoggedIn = !!user;

  const navItems = [
    { to: "/", label: "Home", icon: "🏠", public: true },
    { to: "/pharmacies", label: "Pharmacy", icon: "🏥", public: true },

    ...(user?.role === "user"
      ? [
          { to: "/parashops", label: "Para Shop", icon: "🛍️" },
          { to: "/orders", label: "Mes commandes", icon: "📦" },
        ]
      : []),

    ...(user?.role === "pharmacist"
      ? [
          { to: "/pharmacist/dashboard", label: "Dashboard", icon: "📊" },
          { to: "/pharmacist/inventaire", label: "Inventaire", icon: "📋" },
          { to: "/pharmacist/orders", label: "Commandes", icon: "🛒" },
        ]
      : []),

    ...(user?.role === "parashop_manager"
      ? [
          { to: "/parashop/dashboard", label: "Dashboard", icon: "📊" },
          { to: "/parashop/stock", label: "Inventaire", icon: "📋" },
          { to: "/parashop/orders", label: "Commandes", icon: "🛒" },
        ]
      : []),

    ...(user?.role === "admin"
      ? [{ to: "/admin", label: "Admin", icon: "⚙️" }]
      : []),
  ];

  return (
    <>
      <style>{`
        .nav-link-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 14px;
          border-radius: 999px;
          font-size: 13.5px;
          font-weight: 500;
          color: #4b5563;
          transition: all 0.18s ease;
          text-decoration: none;
          border: 1.5px solid transparent;
        }

        .nav-link-pill:hover {
          background: #f0faf6;
          color: #1d4ed8;
          border-color: #d4f0e8;
        }

        .nav-link-pill.active {
          background: linear-gradient(135deg, #eff6ff, #f0faf6);
          color: #1d4ed8;
          border-color: #bfdbfe;
          font-weight: 600;
        }

        .nav-icon {
          font-size: 14px;
        }
      `}</style>

      <nav
        className="sticky top-0 z-40"
        style={{
          background: user?.role === "pharmacist" 
            ? "linear-gradient(135deg, rgba(30, 58, 138, 0.98), rgba(59, 130, 246, 0.95))"
            : user?.role === "parashop_manager"
            ? "linear-gradient(135deg, rgba(194, 65, 12, 0.98), rgba(249, 115, 22, 0.95))"
            : "rgba(255,255,255,0.92)",
          backdropFilter: "blur(16px)",
          borderBottom: user?.role === "pharmacist"
            ? "2px solid rgba(59, 130, 246, 0.3)"
            : user?.role === "parashop_manager"
            ? "2px solid rgba(249, 115, 22, 0.3)"
            : "1px solid rgba(0,0,0,0.06)",
          boxShadow: user?.role === "pharmacist"
            ? "0 4px 20px rgba(59, 130, 246, 0.2)"
            : user?.role === "parashop_manager"
            ? "0 4px 20px rgba(249, 115, 22, 0.2)"
            : "0 1px 20px rgba(0,0,0,0.07)",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">

          {/* LOGO */}
          <Link to="/" className="flex items-center gap-2 group">
            <div
              className="h-9 w-9 rounded-xl flex items-center justify-center"
              style={{
                background: user?.role === "pharmacist"
                  ? "linear-gradient(135deg, #ffffff, #e0e7ff)"
                  : user?.role === "parashop_manager"
                  ? "linear-gradient(135deg, #ffffff, #fed7aa)"
                  : "linear-gradient(135deg, #5ec4a8, #3b82f6)",
              }}
            >
              <span className={`text-font-bold ${user?.role === "pharmacist" ? "text-blue-600" : user?.role === "parashop_manager" ? "text-orange-600" : "text-white"}`}>+</span>
            </div>
            <span className={`font-bold text-lg ${(user?.role === "pharmacist" || user?.role === "parashop_manager") ? "text-white" : ""}`}>
              Pharma<span className={(user?.role === "pharmacist" || user?.role === "parashop_manager") ? (user?.role === "parashop_manager" ? "text-orange-200" : "text-blue-200") : "text-blue-600"}>Connect</span>
            </span>
            {user?.role === "pharmacist" && (
              <span className="ml-3 px-3 py-1 bg-blue-400/30 text-blue-100 text-xs font-semibold rounded-full border border-blue-300/50">
                🏥 Pharmacien
              </span>
            )}
            {user?.role === "parashop_manager" && (
              <span className="ml-3 px-3 py-1 bg-orange-400/30 text-orange-100 text-xs font-semibold rounded-full border border-orange-300/50">
                🛍️ Para Shop
              </span>
            )}
          </Link>

          {/* NAV ITEMS */}
          {isLoggedIn && (
            <div className="hidden md:flex items-center gap-1">
              {navItems
                .filter(item => !(user?.role === "pharmacist" && item.to === "/pharmacies") && !(user?.role === "parashop_manager" && item.to === "/pharmacies"))
                .map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => {
                    if (user?.role === "pharmacist") {
                      return `px-4 py-2 rounded-lg font-medium transition-all ${
                        isActive 
                          ? "bg-white text-blue-600 shadow-lg"
                          : "text-white hover:bg-white/20"
                      }`;
                    }
                    if (user?.role === "parashop_manager") {
                      return `px-4 py-2 rounded-lg font-medium transition-all ${
                        isActive 
                          ? "bg-white text-orange-600 shadow-lg"
                          : "text-white hover:bg-white/20"
                      }`;
                    }
                    return `nav-link-pill ${isActive ? "active" : ""}`;
                  }}
                >
                  <span>{item.icon}</span>
                  {item.label}
                </NavLink>
              ))}
            </div>
          )}

          {/* RIGHT SIDE */}
          <div className="flex items-center gap-3">
            {!isLoggedIn ? (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className={`px-4 py-2 rounded-xl font-semibold transition ${
                    user?.role === "pharmacist"
                      ? "text-white hover:bg-white/20"
                      : "text-gray-700 hover:bg-blue-50 hover:text-blue-600"
                  }`}
                >
                  Connexion
                </Link>

                <Link
                  to="/register"
                  className="px-5 py-2.5 rounded-2xl font-semibold text-white shadow-md"
                  style={{
                    background: "linear-gradient(135deg,#3b82f6,#5ec4a8)",
                  }}
                >
                  S'inscrire →
                </Link>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <div ref={dropdownRef} className="relative">
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl border transition ${
                      user?.role === "pharmacist"
                        ? "bg-white/20 border-white/30 text-white hover:bg-white/30"
                        : "border-gray-300 hover:border-blue-200"
                    }`}
                  >
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                      user?.role === "pharmacist"
                        ? "bg-white text-blue-600"
                        : "bg-gradient-to-r from-blue-500 to-teal-400 text-white"
                    }`}>
                      {user?.name?.charAt(0)}
                    </div>
                    <span className={`text-sm font-semibold ${user?.role === "pharmacist" ? "text-white" : ""}`}>
                      {user?.name}
                    </span>
                  </button>

                  {dropdownOpen && (
                    <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-lg border p-2 z-50">
                      <div className="px-3 py-2 border-b">
                        <p className="font-semibold">{user.name}</p>
                        <p className="text-xs text-gray-400">{user?.role === "pharmacist" ? "🏥 Pharmacien" : user.role}</p>
                      </div>

                      <Link
                        to="/profile"
                        className="block px-3 py-2 text-sm hover:bg-gray-50 rounded-lg"
                        onClick={() => setDropdownOpen(false)}
                      >
                        Profil
                      </Link>

                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-3 py-2 text-sm text-red-500 hover:bg-red-50 rounded-lg"
                      >
                        Déconnexion
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </nav>
    </>
  );
}