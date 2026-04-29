import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-100 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-6 text-sm text-gray-500">
            <span className="font-semibold text-gray-700">Quick links</span>
            <Link to="/" className="hover:text-gray-900 transition-colors">Home</Link>
            <Link to="/pharmacies" className="hover:text-gray-900 transition-colors">Pharmacy</Link>
            <Link to="/parashops" className="hover:text-gray-900 transition-colors">Para Shop</Link>
            <Link to="/orders" className="hover:text-gray-900 transition-colors">Commandes</Link>
            <Link to="/login" className="hover:text-gray-900 transition-colors">Account</Link>
          </div>
          <p className="text-sm text-gray-400">
            © {new Date().getFullYear()} Health Hub AI. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
