import { useEffect, useState } from "react";
import { adminAPI } from "../../api/admin.api";
import Badge from "../../components/common/Badge";
import Modal from "../../components/common/Modal";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { useToast } from "../../hooks/useToast";
import { formatDate } from "../../utils/helpers";

export default function UserManagement() {
  const toast = useToast();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");

  // ─────────────────────────────────────────────
  // LOAD USERS
  // ─────────────────────────────────────────────
  const load = async () => {
    try {
      const { data } = await adminAPI.getAllUsers();

      const list =
        data?.data ||
        data?.users ||
        (Array.isArray(data) ? data : []);

      setUsers(list);
    } catch (err) {
      console.error(err);
      setUsers([]);
      toast.error("Erreur chargement utilisateurs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // ─────────────────────────────────────────────
  // ROLE ASSIGN (FIXED)
  // ─────────────────────────────────────────────
  const assignRole = async (id, role) => {
    try {
      const payload = { role };

      // pharmacist
      if (role === "pharmacist") {
        const pharmacyId = prompt("Enter pharmacy ID:");
        if (!pharmacyId) return toast.error("pharmacyId requis");
        payload.pharmacyId = pharmacyId.trim();
      }

      // parashop manager (FIXED KEY NAME)
      if (role === "parashop_manager") {
        const paraShopId = prompt("Enter paraShop ID:");
        if (!paraShopId) return toast.error("paraShopId requis");
        payload.paraShopId = paraShopId.trim();
      }

      await adminAPI.assignRole(id, payload);

      toast.success("Rôle mis à jour");
      load();
    } catch (err) {
      console.error(err?.response?.data || err);
      toast.error(err?.response?.data?.message || "Erreur rôle");
    }
  };

  // ─────────────────────────────────────────────
  // TOGGLE APPROVAL
  // ─────────────────────────────────────────────
  const toggleApproval = async (id) => {
    try {
      await adminAPI.toggleApproval(id);
      toast.success("Statut mis à jour");
      load();
    } catch {
      toast.error("Erreur statut");
    }
  };

  // ─────────────────────────────────────────────
  // TOGGLE EMAIL VERIFICATION (🔥 NEW FEATURE)
  // ─────────────────────────────────────────────
  const toggleVerification = async (id) => {
    try {
      await adminAPI.forceVerifyUser(id);
      toast.success("Vérification mise à jour");
      load();
    } catch (err) {
      console.error(err);
      toast.error("Erreur vérification");
    }
  };

  // ─────────────────────────────────────────────
  // DELETE USER
  // ─────────────────────────────────────────────
  const deleteUser = async (id) => {
    if (!confirm("Supprimer cet utilisateur ?")) return;

    try {
      await adminAPI.deleteUser(id);
      toast.success("Utilisateur supprimé");
      setSelected(null);
      load();
    } catch {
      toast.error("Erreur suppression");
    }
  };

  // ─────────────────────────────────────────────
  // FILTER SAFE
  // ─────────────────────────────────────────────
  const filtered = users.filter((u) =>
    (u?.name || "").toLowerCase().includes(search.toLowerCase()) ||
    (u?.email || "").toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <LoadingSpinner />;

  return (
    <div className="p-6 max-w-7xl">

      <h1 className="text-2xl font-bold mb-6">
        Gestion des utilisateurs
      </h1>

      {/* SEARCH */}
      <input
        className="input mb-4 max-w-sm"
        placeholder="Rechercher..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* TABLE */}
      <div className="bg-white border rounded-xl p-4 overflow-x-auto">

        <table className="w-full text-sm">

          <thead>
            <tr className="border-b">
              <th className="text-left py-3">Nom</th>
              <th className="text-left">Email</th>
              <th className="text-left">Rôle</th>
              <th className="text-left">Statut</th>
              <th className="text-left">Email</th>
              <th className="text-left">Date</th>
              <th className="text-left">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((u) => (
              <tr key={u._id} className="border-b hover:bg-gray-50">

                <td className="py-3 font-medium">{u?.name}</td>
                <td>{u?.email}</td>

                <td><Badge status={u?.role} /></td>

                <td>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    u?.isApproved
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}>
                    {u?.isApproved ? "Actif" : "Suspendu"}
                  </span>
                </td>

                {/* EMAIL VERIFICATION STATUS */}
                <td>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    u?.isVerified
                      ? "bg-blue-100 text-blue-700"
                      : "bg-gray-200 text-gray-700"
                  }`}>
                    {u?.isVerified ? "Vérifié" : "Non vérifié"}
                  </span>
                </td>

                <td>{formatDate(u?.createdAt)}</td>

                <td className="flex gap-2 text-xs">

                  <button onClick={() => setSelected(u)} className="text-blue-600">
                    Détails
                  </button>

                  <button onClick={() => toggleApproval(u._id)} className="text-yellow-600">
                    Toggle
                  </button>

                  {/* NEW VERIFY BUTTON */}
                  <button onClick={() => toggleVerification(u._id)} className="text-green-600">
                    Verify
                  </button>

                  <button onClick={() => deleteUser(u._id)} className="text-red-600">
                    Supprimer
                  </button>

                </td>

              </tr>
            ))}
          </tbody>

        </table>
      </div>

      {/* MODAL */}
      <Modal
        isOpen={!!selected}
        onClose={() => setSelected(null)}
        title="Utilisateur"
      >
        {selected && (
          <div className="space-y-4">

            <div>
              <p className="font-bold">{selected.name}</p>
              <p className="text-gray-500 text-sm">{selected.email}</p>
            </div>

            {/* ROLE CHANGE */}
            <div>
              <label className="text-sm font-medium">
                Changer le rôle
              </label>

              <select
                className="input mt-1"
                value={selected.role}
                onChange={(e) => {
                  const role = e.target.value;
                  assignRole(selected._id, role);
                  setSelected({ ...selected, role });
                }}
              >
                <option value="user">Patient</option>
                <option value="pharmacist">Pharmacien</option>
                <option value="parashop_manager">Gérant Para</option>
                <option value="admin">Admin</option>
              </select>
            </div>

          </div>
        )}
      </Modal>

    </div>
  );
}