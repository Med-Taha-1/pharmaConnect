import { useEffect, useState } from "react";
import { medicamentAPI } from "../../api/medicament.api";
import Modal from "../../components/common/Modal";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { useToast } from "../../hooks/useToast";

export default function MedicamentManagement() {
  const toast = useToast();

  const [medicaments, setMedicaments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const [search, setSearch] = useState("");

  const [form, setForm] = useState({
    name: "",
    category: "",
    description: "",
    manufacturer: "",
    dosage: "",
    sideEffects: "",
    requiresPrescription: false,
    isActive: true,
  });

  const [image, setImage] = useState(null);

  // ✅ SAFE LOAD (FIX MAP + API SHAPES)
  const load = async () => {
    setLoading(true);

    try {
      const { data } = await medicamentAPI.getAll();

      const safeData = Array.isArray(data)
        ? data
        : Array.isArray(data?.medicaments)
        ? data.medicaments
        : Array.isArray(data?.data)
        ? data.data
        : [];

      setMedicaments(safeData);
    } catch (err) {
      console.error(err);
      setMedicaments([]);
      toast.error("Erreur chargement médicaments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: "",
      category: "",
      description: "",
      manufacturer: "",
      dosage: "",
      sideEffects: "",
      requiresPrescription: false,
      isActive: true,
    });
    setImage(null);
    setModalOpen(true);
  };

  const openEdit = (m) => {
    setEditing(m);

    setForm({
      name: m?.name || "",
      category: m?.category || "",
      description: m?.description || "",
      manufacturer: m?.manufacturer || "",
      dosage: m?.dosage || "",
      sideEffects: m?.sideEffects || "",
      requiresPrescription: m?.requiresPrescription || false,
      isActive: m?.isActive ?? true,
    });

    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();

    const fd = new FormData();

    Object.entries(form).forEach(([k, v]) => {
      fd.append(k, v);
    });

    if (image) fd.append("image", image);

    try {
      if (editing) await medicamentAPI.update(editing._id, fd);
      else await medicamentAPI.create(fd);

      toast.success(editing ? "Mis à jour" : "Créé");
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Supprimer ce médicament ?")) return;

    try {
      await medicamentAPI.remove(id);
      toast.success("Supprimé");
      load();
    } catch {
      toast.error("Erreur");
    }
  };

  // ✅ SAFE FILTER (prevents crash if name missing)
  const filtered = (medicaments || []).filter((m) =>
    (m?.name || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex-1 p-6 max-w-7xl">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Gestion médicaments
        </h1>

        <button onClick={openCreate} className="btn-primary">
          + Ajouter
        </button>
      </div>

      <input
        type="text"
        className="input max-w-sm mb-4"
        placeholder="Rechercher..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left py-3 px-4 font-medium text-gray-600">
                  Nom
                </th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">
                  Catégorie
                </th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">
                  Fabricant
                </th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">
                  Ordonnance
                </th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((m) => (
                <tr
                  key={m._id}
                  className="border-b border-gray-50 hover:bg-gray-50"
                >
                  <td className="py-3 px-4 font-medium">{m.name}</td>
                  <td className="py-3 px-4 text-gray-500">{m.category}</td>
                  <td className="py-3 px-4 text-gray-500">
                    {m.manufacturer || "—"}
                  </td>
                  <td className="py-3 px-4">
                    {m.requiresPrescription ? "✅" : "—"}
                  </td>

                  <td className="py-3 px-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEdit(m)}
                        className="text-blue-600 hover:underline text-xs"
                      >
                        Modifier
                      </button>

                      <button
                        onClick={() => handleDelete(m._id)}
                        className="text-red-600 hover:underline text-xs"
                      >
                        Supprimer
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* MODAL */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Modifier médicament" : "Nouveau médicament"}
      >
        <form onSubmit={handleSave} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
          {/* Basic Information */}
          <div className="bg-blue-50 p-3 rounded-lg mb-4">
            <h3 className="font-semibold text-gray-800 text-sm mb-3">📋 Informations de base</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nom du médicament *</label>
                <input
                  className="input"
                  placeholder="ex: Doliprane 500mg"
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Catégorie *</label>
                <input
                  className="input"
                  placeholder="ex: Analgésique, Antibiotique"
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  className="input"
                  placeholder="Description détaillée du médicament"
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                />
              </div>
            </div>
          </div>

          {/* Manufacturer & Dosage */}
          <div className="bg-green-50 p-3 rounded-lg mb-4">
            <h3 className="font-semibold text-gray-800 text-sm mb-3">🏭 Détails du produit</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fabricant</label>
                <input
                  className="input"
                  placeholder="ex: Sanofi"
                  value={form.manufacturer}
                  onChange={(e) =>
                    setForm({ ...form, manufacturer: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Dosage</label>
                <input
                  className="input"
                  placeholder="ex: 500mg"
                  value={form.dosage}
                  onChange={(e) =>
                    setForm({ ...form, dosage: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="mt-3">
              <label className="block text-sm font-medium text-gray-700 mb-1">Effets secondaires</label>
              <textarea
                className="input"
                placeholder="Énumérez les effets secondaires courants"
                rows={2}
                value={form.sideEffects}
                onChange={(e) =>
                  setForm({ ...form, sideEffects: e.target.value })
                }
              />
            </div>
          </div>

          {/* Regulations & Status */}
          <div className="bg-purple-50 p-3 rounded-lg mb-4">
            <h3 className="font-semibold text-gray-800 text-sm mb-3">⚖️ Réglementations et statut</h3>
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.requiresPrescription}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      requiresPrescription: e.target.checked,
                    })
                  }
                />
                <span className="font-medium text-gray-700">Nécessite une ordonnance</span>
              </label>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      isActive: e.target.checked,
                    })
                  }
                />
                <span className="font-medium text-gray-700">Médicament actif</span>
              </label>
            </div>
          </div>

          {/* Image Upload */}
          <div className="bg-indigo-50 p-3 rounded-lg mb-4">
            <h3 className="font-semibold text-gray-800 text-sm mb-3">🖼️ Image du médicament</h3>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImage(e.target.files[0])}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-2xl file:border-0 file:bg-blue-50 file:text-blue-600 file:cursor-pointer"
            />
            {image && <p className="text-xs text-green-600 mt-2">✓ Image sélectionnée: {image.name}</p>}
          </div>

          <div className="flex gap-3">
            <button className="btn-primary flex-1">
              💾 Enregistrer
            </button>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="btn-secondary flex-1"
            >
              Annuler
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}