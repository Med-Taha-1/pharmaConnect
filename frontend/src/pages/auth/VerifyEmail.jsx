import { useEffect, useState, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { authAPI } from "../../api/auth.api";
import LoadingSpinner from "../../components/common/LoadingSpinner";

const bgStyle = { background: 'linear-gradient(135deg,#f0faf6 0%,#f5f7f5 50%,#fef3ec 100%)' };

export default function VerifyEmail() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("");
  const verificationAttempted = useRef(false);

  useEffect(() => {
    if (verificationAttempted.current) return; // Prevent double verification
    verificationAttempted.current = true;

    const verify = async () => {
      try {
        const { data } = await authAPI.verifyEmail(token);
        setStatus("success");
        setMessage(data.message);
        setTimeout(() => navigate("/login"), 3000);
      } catch (err) {
        setStatus("error");
        setMessage(err.response?.data?.message || "Lien de vérification invalide");
      }
    };
    if (token) verify();
  }, [token, navigate]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center px-4" style={bgStyle}>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center max-w-md w-full">
          <LoadingSpinner />
          <p className="text-gray-500 mt-4">Vérification en cours...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={bgStyle}>
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center max-w-md w-full">
        {status === "success" ? (
          <>
            <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">✅</span>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Email vérifié !</h2>
            <p className="text-gray-500 mb-4">{message}</p>
            <p className="text-sm text-gray-400 mb-4">Redirection vers la page de connexion...</p>
            <Link to="/login" className="btn-primary inline-flex">
              Se connecter maintenant
            </Link>
          </>
        ) : (
          <>
            <div className="h-16 w-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">❌</span>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Vérification échouée</h2>
            <p className="text-gray-500 mb-4">{message}</p>
            <Link to="/login" className="btn-primary inline-flex">
              Retour à la connexion
            </Link>
          </>
        )}
      </div>
    </div>
  );
}