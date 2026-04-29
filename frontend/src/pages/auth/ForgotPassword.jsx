import { useState } from "react";
import { Link } from "react-router-dom";
import { authAPI } from "../../api/auth.api";
import { useToast } from "../../hooks/useToast";

export default function ForgotPassword() {
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authAPI.forgotPassword({ email });
      setSent(true);
      toast.success("Email envoyé !");
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{background:'linear-gradient(135deg,#f0faf6 0%,#f5f7f5 50%,#fef3ec 100%)'}}>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="h-14 w-14 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{background:'linear-gradient(135deg,#5ec4a8,#3b82f6)'}}>
            <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"/></svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Mot de passe oublié</h1>
          <p className="text-gray-500 mt-1 text-sm">Nous vous enverrons un lien de réinitialisation</p>
        </div>

        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
          {sent ? (
            <div className="text-center py-4">
              <div className="text-5xl mb-4">📧</div>
              <p className="font-semibold text-gray-900 mb-2">Email envoyé !</p>
              <p className="text-gray-500 text-sm">Vérifiez votre boîte mail pour le lien de réinitialisation.</p>
              <Link to="/login" className="btn-primary inline-flex mt-6">Retour à la connexion</Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Email</label>
                <input type="email" className="input" placeholder="votre@email.com" value={email} onChange={e => setEmail(e.target.value)} required/>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full py-3">
                {loading ? "Envoi..." : "Envoyer le lien"}
              </button>
            </form>
          )}
          <p className="text-center text-sm text-gray-500 mt-5">
            <Link to="/login" className="font-semibold hover:underline" style={{color:'#3b82f6'}}>← Retour à la connexion</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
