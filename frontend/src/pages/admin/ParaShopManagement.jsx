import { useEffect, useState } from "react";
import { parashopAPI } from "../../api/parashop.api";
import Modal from "../../components/common/Modal";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { useToast } from "../../hooks/useToast";

export default function ParaShopManagement() {
  const toast = useToast();

  const [shops, setShops] = useState([]);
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

  // ✅ SAFE DATA HANDLING (FIX FOR .map ERROR)
  const load = async () => {
    setLoading(true);

    try {
      const { data } = await parashopAPI.getAll();

      const safeData = Array.isArray(data)
        ? data
        : Array.isArray(data?.parashops)
        ? data.parashops
        : Array.isArray(data?.shops)
        ? data.shops
        : [];

      setShops(safeData);
    } catch (err) {
      console.error(err);
      setShops([]);
      toast.error("Erreur chargement parashops");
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

  const openEdit = (s) => {
    setEditing(s);
    const [lng, lat] = s.location?.coordinates || [];

    setForm({
      name: s.name || "",
      address: s.address || "",
      phone: s.phone || "",
      email: s.email || "",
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
      if (editing) await parashopAPI.update(editing._id, fd);
      else await parashopAPI.create(fd);

      toast.success(editing ? "Mis à jour" : "Créé");
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur");
    }
  };

  const toggleActive = async (id) => {
    try {
      await parashopAPI.toggleActive(id);
      toast.success("Statut mis à jour");
      load();
    } catch {
      toast.error("Erreur");
    }
  };

  return (
    <div className="flex-1 p-6 max-w-7xl">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Gestion Para Shops
        </h1>
        <button onClick={openCreate} className="btn-primary">
          + Ajouter
        </button>
      </div>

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
                  Statut
                </th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {(shops || []).map((s) => (
                <tr
                  key={s._id}
                  className="border-b border-gray-50 hover:bg-gray-50"
                >
                  <td className="py-3 px-4 font-medium">{s.name}</td>
                  <td className="py-3 px-4 text-gray-500">{s.address}</td>

                  <td className="py-3 px-4">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        s.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {s.isActive ? "Actif" : "Inactif"}
                    </span>
                  </td>

                  <td className="py-3 px-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEdit(s)}
                        className="text-blue-600 hover:underline text-xs"
                      >
                        Modifier
                      </button>

                      <button
                        onClick={() => toggleActive(s._id)}
                        className="text-yellow-600 hover:underline text-xs"
                      >
                        {s.isActive ? "Désactiver" : "Activer"}
                      </button>

                      <button
                        onClick={async () => {
                          if (confirm("Supprimer ?")) {
                            await parashopAPI.remove(s._id);
                            load();
                          }
                        }}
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
        title={editing ? "Modifier para shop" : "Nouveau para shop"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <input
            className="input"
            placeholder="Nom"
            value={form.name}
            onChange={(e) =>
              setForm({ ...form, name: e.target.value })
            }
            required
          />

          <input
            className="input"
            placeholder="Adresse"
            value={form.address}
            onChange={(e) =>
              setForm({ ...form, address: e.target.value })
            }
            required
          />

          <div className="grid grid-cols-2 gap-4">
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
          </div>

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