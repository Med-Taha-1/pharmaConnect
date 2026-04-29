import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authAPI } from "../../api/auth.api";
import { useToast } from "../../hooks/useToast";

/* ✅ MOVE FIELD OUTSIDE COMPONENT (IMPORTANT FIX) */
function Field({ label, name, type = "text", placeholder, required, value, onChange, error }) {
  return (
    <div>
      <label className="label">
        {label} {required && "*"}
      </label>

      <input
        type={type}
        name={name}
        className={`input ${error ? "border-red-400 ring-2 ring-red-100" : ""}`}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
      />

      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
}

export default function Register() {
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    address: "",
    role: "user",
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  /* ✅ FIXED STATE UPDATE (NO STALE REFS) */
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!form.name.trim()) newErrors.name = "Le nom est obligatoire";
    if (!form.email.trim()) newErrors.email = "L'email est obligatoire";
    if (!form.password.trim()) newErrors.password = "Le mot de passe est obligatoire";

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (form.email && !emailRegex.test(form.email))
      newErrors.email = "Email invalide";

    const passwordRegex = /^(?=.*[A-Z])(?=.*\d)[A-Za-z\d]{8,}$/;
    if (form.password && !passwordRegex.test(form.password))
      newErrors.password = "Min 8 caractères, 1 majuscule et 1 chiffre";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Veuillez corriger les erreurs");
      return;
    }

    setLoading(true);

    try {
      await authAPI.register(form);

      toast.success("Compte créé ! Vérifiez votre email.");

      navigate("/login", { state: { email: form.email } });
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur d'inscription");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-10"
      style={{
        background:
          "linear-gradient(135deg,#f0faf6 0%,#f5f7f5 50%,#fef3ec 100%)",
      }}
    >
      <div className="w-full max-w-md">
        {/* HEADER */}
        <div className="text-center mb-7">
          <h1 className="text-2xl font-bold text-gray-900">
            Create your account
          </h1>
          <p className="text-gray-500 mt-1 text-sm">
            Join Health Hub AI today
          </p>
        </div>

        {/* FORM */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
          <form onSubmit={handleSubmit} className="space-y-4">

            <Field
              label="Nom complet"
              name="name"
              placeholder="Votre nom"
              required
              value={form.name}
              onChange={handleChange}
              error={errors.name}
            />

            <Field
              label="Email"
              name="email"
              type="email"
              placeholder="votre@email.com"
              required
              value={form.email}
              onChange={handleChange}
              error={errors.email}
            />

            {/* PASSWORD */}
            <div>
              <label className="label">Mot de passe *</label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  className={`input pr-11 ${
                    errors.password ? "border-red-400 ring-2 ring-red-100" : ""
                  }`}
                  placeholder="Min 8 caractères, 1 majuscule, 1 chiffre"
                  value={form.password}
                  onChange={handleChange}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-3 top-2 text-gray-400"
                >
                  👁
                </button>
              </div>

              {errors.password && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.password}
                </p>
              )}
            </div>

            <Field
              label="Téléphone"
              name="phone"
              placeholder="+216 XX XXX XXX"
              value={form.phone}
              onChange={handleChange}
              error={errors.phone}
            />

            <Field
              label="Adresse"
              name="address"
              placeholder="Votre adresse"
              value={form.address}
              onChange={handleChange}
              error={errors.address}
            />

            {/* ROLE */}
            <div>
              <label className="label">Je suis *</label>

              <select
                name="role"
                className="input"
                value={form.role}
                onChange={handleChange}
              >
                <option value="user">Patient</option>
                <option value="pharmacist">Pharmacien</option>
                <option value="parashop_manager">
                  Gérant Parapharmacie
                </option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3"
            >
              {loading ? "Création..." : "Créer mon compte"}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-5">
            Déjà un compte?{" "}
            <Link to="/login" className="text-blue-600 font-semibold">
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}