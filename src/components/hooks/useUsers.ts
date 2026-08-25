import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { getUsers, saveUser, deleteUser} from "../services/usersService";


export const useUsers = () => {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [search, setSearch] = useState("");
  const [preview, setPreview] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  // ======================
  // GET USERS
  // ======================
 const fetchUsers = async () => {
  try {
    const data = await getUsers();

    setUsers(data);

  } catch (error) {
    Swal.fire("Error", "No se pudieron cargar los usuarios", "error");

  } finally {
    setTimeout(() => setLoading(false), 500);
  }
};

  useEffect(() => {
    fetchUsers();
  }, []);

  // MODAL
  const openModal = (user = null) => {
    setSelectedUser(
      user
        ? { ...user, ...user.info_user }
        : {
            name: "",
            email: "",
            password: "",
            role: "user",
            first_name: "",
            last_name: "",
            document: "",
            phone: "",
            address: "",
            profile_image: null,
          }
    );

    setPreview(null);
    setModalVisible(true);
    setFormErrors({});
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedUser(null);
    setPreview(null);
    setFormErrors({});
  };

  // VALIDATION
  const validateAll = () => {
    const fields = ["name", "email", "password", "first_name", "last_name"];
    const newErrors = {};

    fields.forEach((field) => {
      const value = selectedUser?.[field] || "";

      switch (field) {
        case "name":
          if (!value.trim()) newErrors.name = "El nombre es obligatorio";
          break;
        case "email":
          if (!value.trim()) newErrors.email = "El email es obligatorio";
          else if (!/\S+@\S+\.\S+/.test(value))
            newErrors.email = "Email inválido";
          break;
        case "password":
          if (!selectedUser?.id && value.length < 6)
            newErrors.password = "Mínimo 6 caracteres";
          break;
        case "first_name":
          if (!value.trim())
            newErrors.first_name = "Nombre real obligatorio";
          break;
        case "last_name":
          if (!value.trim())
            newErrors.last_name = "Apellido obligatorio";
          break;
      }
    });

    setFormErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // SAVE
  const handleSave = async () => {
    try {
      if (!validateAll()) {
        Swal.fire("Error", "Completa los campos obligatorios", "warning");
        return;
      }

      await saveUser(selectedUser, token);

      Swal.fire("Usuario guardado", "", "success");
      fetchUsers();
      closeModal();
    } catch (error) {
      Swal.fire("Error", "No se pudo guardar", "error");
    }
  };

  // DELETE
  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "¿Eliminar usuario?",
      icon: "warning",
      showCancelButton: true,
    });

    if (!result.isConfirmed) return;

    try {
      await deleteUser(id, token);

      Swal.fire("Eliminado", "", "success");
      fetchUsers();
    } catch {
      Swal.fire("Error", "No se pudo eliminar", "error");
    }
  };

  // FILTER
  const filteredUsers = users.filter((u) => {
    const text = search.toLowerCase();
    const fullName =
      `${u.info_user?.first_name || ""} ${u.info_user?.last_name || ""}`.toLowerCase();

    return (
      u.name?.toLowerCase().includes(text) ||
      u.email?.toLowerCase().includes(text) ||
      u.role?.toLowerCase().includes(text) ||
      fullName.includes(text)
    );
  });

  return {
    users,
    selectedUser,
    setSelectedUser,
    modalVisible,
    search,
    setSearch,
    preview,
    setPreview,
    formErrors,
    setFormErrors,
    loading,
    filteredUsers,
    openModal,
    closeModal,
    handleSave,
    handleDelete,
    fetchUsers
  };
};