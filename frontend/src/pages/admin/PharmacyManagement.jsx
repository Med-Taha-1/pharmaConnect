import { useEffect, useState } from "react";
import { pharmacyAPI } from "../../api/pharmacy.api";
import Modal from "../../components/common/Modal";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { useToast } from "../../hooks/useToast";
import { safeArray } from "../../utils/helpers";

export default function PharmacyManagement() {
  const toast = useToast();

  const [pharmacies, setPharmacies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const [form, setForm] = useState({
    name: "",
    address: "",
    phone: "",
    email: "",
    lat: "",
    lng: "",
  });

  const [image, setImage] = useState(null);

  // ✅ FIXED LOAD FUNCTION (NO MORE FREEZE)
  const load = async () => {
    setLoading(true);

    try {
      const { data } = await pharmacyAPI.getAll();

      const list = safeArray(data);

      setPharmacies(list);
    } catch (err) {
      console.error("Pharmacy load error:", err);
      setPharmacies([]);
      toast.error("Erreur chargement pharmacies");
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
      address: "",
      phone: "",
      email: "",
      lat: "",
      lng: "",
    });
    setImage(null);
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    const [lng, lat] = p.location?.coordinates || [];

    setForm({
      name: p.name || "",
      address: p.address || "",
      phone: p.phone || "",
      email: p.email || "",
      lat: lat || "",
      lng: lng || "",
    });

    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();

    const fd = new FormData();
    fd.append("name", form.name);
    fd.append("address", form.address);
    fd.append("phone", form.phone);
    fd.append("email", form.email);
    fd.append("location[type]", "Point");
    fd.append("location[coordinates][0]", form.lng);
    fd.append("location[coordinates][1]", form.lat);

    if (image) fd.append("image", image);

    try {
      if (editing) {
        await pharmacyAPI.update(editing._id, fd);
        toast.success("Mis à jour");
      } else {
        await pharmacyAPI.create(fd);
        toast.success("Créée");
      }

      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur");
    }
  };

  const toggleActive = async (id) => {
    try {
      await pharmacyAPI.toggleActive(id);
      toast.success("Statut mis à jour");
      load();
    } catch (err) {
      toast.error("Erreur");
    }
  };

  return (
    <div className="flex-1 p-6 max-w-7xl">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Gestion des pharmacies
        </h1>

        <button onClick={openCreate} className="btn-primary">
          + Ajouter
        </button>
      </div>

      {/* TABLE */}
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
                  Adresse
                </th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">
                  Téléphone
                </th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">
                  Statut
                </th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {pharmacies.map((p) => (
                <tr
                  key={p._id}
                  className="border-b border-gray-50 hover:bg-gray-50"
                >
                  <td className="py-3 px-4 font-medium">{p.name}</td>
                  <td className="py-3 px-4 text-gray-500">{p.address}</td>
                  <td className="py-3 px-4 text-gray-500">
                    {p.phone || "—"}
                  </td>

                  <td className="py-3 px-4">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        p.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {p.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td className="py-3 px-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEdit(p)}
                        className="text-blue-600 hover:underline text-xs"
                      >
                        Modifier
                      </button>

                      <button
                        onClick={() => toggleActive(p._id)}
                        className="text-yellow-600 hover:underline text-xs"
                      >
                        {p.isActive ? "Désactiver" : "Activer"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {pharmacies.length === 0 && (
                <tr>
                  <td
                    colSpan="5"
                    className="text-center py-6 text-gray-400"
                  >
                    Aucune pharmacie trouvée
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* MODAL */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Modifier pharmacie" : "Nouvelle pharmacie"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <input
            className="input"
            placeholder="Nom"
            value={form.name}
            onChange={(e) =>
              setForm({ ...form, name: e.target.value })
            }
          />

          <input
            className="input"
            placeholder="Adresse"
            value={form.address}
            onChange={(e) =>
              setForm({ ...form, address: e.target.value })
            }
          />

          <input
            className="input"
            placeholder="Téléphone"
            value={form.phone}
            onChange={(e) =>
              setForm({ ...form, phone: e.target.value })
            }
          />

          <input
            className="input"
            placeholder="Email"
            value={form.email}
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
          />

          <div className="grid grid-cols-2 gap-4">
            <input
              className="input"
              placeholder="Latitude"
              value={form.lat}
              onChange={(e) =>
                setForm({ ...form, lat: e.target.value })
              }
            />

            <input
              className="input"
              placeholder="Longitude"
              value={form.lng}
              onChange={(e) =>
                setForm({ ...form, lng: e.target.value })
              }
            />
          </div>

          <input
            type="file"
            onChange={(e) => setImage(e.target.files[0])}
          />

          <div className="flex gap-3">
            <button className="btn-primary flex-1">
              Enregistrer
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