import { useEffect, useState } from "react";
import axios from "axios";
import { API_URL } from "../config";
import Swal from "sweetalert2";
import Sidebar from "../layout/Sidebar";
import "../../css/Users.css";

import { getUsers, deleteUser, saveUser } from "../services/usersService";


function Users() {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [search, setSearch] = useState("");
  const [preview, setPreview] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [loading, setLoading] = useState(true);

  // ======================
// GET USERS
// ======================

const fetchUsers = async () => {
  try {
    const data = await getUsers();

    setUsers(data);

  } catch (error) {
    Swal.fire(
      "Error",
      "No se pudieron cargar los usuarios",
      "error"
    );
  } finally {
    setTimeout(() => setLoading(false), 500);
  }
};

useEffect(() => {
  fetchUsers();
}, []);


  // ======================
  // MODAL
  // ======================
  const openModal = (user = null) => {
    setSelectedUser(
      user
        ? {
            ...user,
            ...user.info_user,
          }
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
  };

  const validateAll = () => {
  const fields = [
    "name",
    "email",
    "password",
    "first_name",
    "last_name"
  ];

  const newErrors = {};

  fields.forEach((field) => {
    const value = selectedUser[field] || "";
    let error = "";

    switch (field) {
      case "name":
        if (!value.trim()) error = "El nombre es obligatorio";
        break;
      case "email":
        if (!value.trim()) error = "El email es obligatorio";
        else if (!/\S+@\S+\.\S+/.test(value)) error = "Email inválido";
        break;
      case "password":
        if (!selectedUser.id && value.length < 6) {
          error = "Mínimo 6 caracteres";
        }
        break;
      case "first_name":
        if (!value.trim()) error = "Nombre real obligatorio";
        break;
      case "last_name":
        if (!value.trim()) error = "Apellido obligatorio";
        break;
    }

    

    if (error) newErrors[field] = error;
  });

  setFormErrors(newErrors);
  return Object.keys(newErrors).length === 0;
};

  // ======================
  // SAVE
  // ======================
  const handleSave = async () => {
    try {

       if (!validateAll()) {
        Swal.fire("Error", "Completa los campos obligatorios", "warning");
      return;
    }
  
      await saveUser(selectedUser);

      Swal.fire("Usuario guardado", "", "success");

      fetchUsers();
      closeModal();
    
    } catch (error) {
      console.error(error);
      Swal.fire("Error", "No se pudo guardar", "error");
    }
  };

  // ======================
  // DELETE
  // ======================
  
  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "¿Eliminar usuario?",
      icon: "warning",
      showCancelButton: true,
    });

    if (!result.isConfirmed) return;

    try {

        await deleteUser(id);

      Swal.fire("Eliminado", "", "success");
      fetchUsers();
    } catch {
      Swal.fire("Error", "No se pudo eliminar", "error");
    }
  };

  // ======================
  // FILTER
  // ======================
  const filteredUsers = users.filter((u) => {
    const text = search.toLowerCase();
    const fullName = `${u.info_user?.first_name || ""} ${u.info_user?.last_name || ""}`.toLowerCase();

    return (
      u.name?.toLowerCase().includes(text) ||
      u.email?.toLowerCase().includes(text) ||
      u.role?.toLowerCase().includes(text) ||
      fullName.includes(text)
    );
  });

const validateField = (field, value) => {
  let error = "";

  switch (field) {
    case "name":
      if (!value.trim()) error = "El nombre es obligatorio";
      break;
    case "email":
      if (!value.trim()) error = "Email obligatorio";
      else if (!/\S+@\S+\.\S+/.test(value)) error = "Email inválido";
      break;
    case "password":
      if (!selectedUser.id && value.length < 6)
        error = "Mínimo 6 caracteres";
      break;
    case "first_name":
      if (!value.trim()) error = "Nombre real obligatorio";
      break;
    case "last_name":
      if (!value.trim()) error = "Apellido obligatorio";
      break;
  }

  setFormErrors((prev) => ({
    ...prev,
    [field]: error,
  }));
};

  return (
   <div className="dashboard-layout">
      <div className="dashboard">
        <Sidebar />

        <div className="dashboard-content">
          <main className="main-content">

        {/* HEADER */}
        <div className="top-bar">
          <h1> Usuarios</h1>

          <div className="top-actions">
            <input
              className="search-input"
              placeholder="Buscar usuario..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <button className="btn-action" onClick={() => openModal()}>
              + Nuevo
            </button>
          </div>
        </div>

{/* TABLE */}

{loading ? (

  <div className="board">
    {[...Array(4)].map((_, colIndex) => (
      <div key={colIndex} className="column">

        <div className="column-title skeleton skeleton-text"></div>

        {[...Array(3)].map((_, i) => (
          <div key={i} className="card skeleton-card">

            <div className="skeleton-line short"></div>
            <div className="skeleton-line"></div>
            <div className="skeleton-line"></div>
            <div className="skeleton-line small"></div>

          </div>
        ))}

      </div>
    ))}
  </div>

) : filteredUsers.length === 0 ? (

  <div className="empty-container">
    <p className="empty-text">
      No se encontraron resultados 🔍
    </p>
  </div>

) : (

  <div className="table-container">

    <table className="users-table">

      <thead>
        <tr>
          <th>Foto</th>
          <th>Usuario</th>
          <th>Email</th>
          <th>Nombre</th>
          <th>Documento</th>
          <th>Teléfono</th>
          <th>Rol</th>
          <th>Acciones</th>
        </tr>
      </thead>

      <tbody>

        {filteredUsers.map((u) => (

          <tr
            key={u.id}
            onClick={() => openModal(u)}
            className="table-row"
          >

            <td>

              <img
                src={
                  u.info_user?.profile_image
                    ? `${API_URL}/storage/${u.info_user.profile_image}`
                    : "/default-avatar.png"
                }
                className="table-avatar"
              />

            </td>

            <td>{u.name}</td>

            <td>{u.email}</td>

            <td>
              {u.info_user?.first_name || "-"}{" "}
              {u.info_user?.last_name || ""}
            </td>

            <td>
              {u.info_user?.document || "-"}
            </td>

            <td>
              {u.info_user?.phone || "-"}
            </td>

            <td>

              <span className="status">
                {u.role}
              </span>

            </td>

            <td className="actions-cell">

  <button
    className="btn-edit"
    onClick={(e) => {
      e.stopPropagation();
      openModal(u);
    }}
  >
    ✏️
  </button>

  <button
    className="btn-delete"
    onClick={(e) => {
      e.stopPropagation();
      handleDelete(u.id);
    }}
  >
    🗑
  </button>

</td>

          </tr>

        ))}

      </tbody>

    </table>

  </div>

)}

        

        {/* MODAL */}
        {modalVisible && (
          <div className="modal-overlay" onClick={closeModal}>
            <div className="modal-container" onClick={(e) => e.stopPropagation()}>

              <h2>{selectedUser.id ? "Editar Usuario" : "Nuevo Usuario"}</h2>

              <div className="modal-grid">

                {/* FORM */}
                <div className="form-section">


                <div className="form-group">
                  <label>Usuario</label>
                    
                    <input
                      placeholder="Ingrese el nombre de usuario"
                      value={selectedUser.name || ""}
                      onChange={(e) => {
                        const value = e.target.value;
                        setSelectedUser({ ...selectedUser, name: value });
                        validateField("name", value);
                      }}
                      className={formErrors.name ? "input error-input" : "input"}
                    />

                    {formErrors.name && <span className="error">{formErrors.name}</span>}
                  
                  </div>


                 <div className="form-group">
                  <label>Email</label>
                    
                  <input
                    placeholder="Ingrese el email"
                    value={selectedUser.email || ""}
                    onChange={(e) => {
                      const value = e.target.value;

                      setSelectedUser({ ...selectedUser, email: value });
                      validateField("email", value);
                    }}
                    className={formErrors.email ? "input error-input" : "input"}
                  />
                  {formErrors.email && <span className="error">{formErrors.email}</span>}
                  </div>


                  {!selectedUser.id && (
                      <>

                    <div className="form-group">
                      <label>Contraseña</label>
                    
                        <input
                          type="password"
                          placeholder="Ingrese la contraseña"
                          onChange={(e) => {
                            const value = e.target.value;
                            setSelectedUser({ ...selectedUser, password: value });
                            validateField("password", value);
                          }}
                          className={formErrors.password ? "input error-input" : "input"}
                        />
                        {formErrors.password && <span className="error">{formErrors.password}</span>}

                        </div> 
                      </>

                    )}


                    
                    <div className="form-group">
                      <label>Nombre</label>

                        <input
                        placeholder="Ingrese el nombre real"
                        value={selectedUser.first_name || ""}
                        onChange={(e) => {
                        const value = e.target.value;
                        setSelectedUser({ ...selectedUser, first_name: value });
                        validateField("first_name", value);
                        }}
                        className={formErrors.first_name ? "input error-input" : "input"}
                        />

                       
                        {formErrors.first_name && <span className="error">{formErrors.first_name}</span>}
                         </div>
                      

                      <div className="form-group">
                      <label>Apellido</label>


                        <input
                        placeholder="Ingrese el apellido"
                        value={selectedUser.last_name || ""}
                        onChange={(e) => {
                          const value = e.target.value;
                          setSelectedUser({ ...selectedUser, last_name: value });
                          validateField("last_name", value);
                        }}
                        className={formErrors.last_name ? "input error-input" : "input"}
                      />

                     

                      {formErrors.last_name && <span className="error">{formErrors.last_name}</span>}
                    </div>


                    
                      <div className="form-group">
                      <label>Nro de Documento</label>

                      <input
                      placeholder="Ingrese el número de documento"
                      value={selectedUser.document || ""}
                      onChange={(e) => {
                        const value = e.target.value;
                        setSelectedUser({ ...selectedUser, document: value });
                        validateField("document", value);
                      }}
                      className={formErrors.document ? "input error-input" : "input"}
                    />
                    {formErrors.document && <span className="error">{formErrors.document}</span>}
                    </div>

                     <div className="form-group">
                      <label>Teléfono</label>


                    <input
                    placeholder="Ingrese el teléfono"
                    value={selectedUser.phone || ""}
                    onChange={(e) => {
                    const value = e.target.value;
                    setSelectedUser({ ...selectedUser, phone: value });
                    validateField("phone", value);
                    }}
                    className={formErrors.phone ? "input error-input" : "input"}
                    />
                    {formErrors.phone && <span className="error">{formErrors.phone}</span>}
                    </div>

                     <div className="form-group">
                      <label>Dirección</label>


                    <input
                    placeholder="Ingrese la dirección"
                    value={selectedUser.address || ""}
                    onChange={(e) => {
                      const value = e.target.value;
                      setSelectedUser({ ...selectedUser, address: value });
                      validateField("address", value);
                    }}
                    className={formErrors.address ? "input error-input" : "input"}
                  />
                  {formErrors.address && <span className="error">{formErrors.address}</span>}
                    </div>

                     <div className="form-group">
                      <label>Rol</label>

                  <select
                    value={selectedUser.role}
                    onChange={(e) =>
                      setSelectedUser({...selectedUser, role: e.target.value})
                    }
                  >
                    <option value="user">Usuario</option>
                    <option value="admin">Admin</option>
                  </select>
                    </div>

                  {/* UPLOAD */}


                <div className="form-group">
                  <label>Foto de Perfil</label>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        setSelectedUser({
                          ...selectedUser,
                          profile_image: file,
                        });
                        setPreview(URL.createObjectURL(file));
                      }
                    }}
                  />
                </div>

                  {/* PREVIEW */}
                  {preview ? (
                    <img src={preview} className="driver-img" />
                  ) : selectedUser.profile_image &&
                    typeof selectedUser.profile_image === "string" ? (
                    <img
                      src={`${API_URL}/storage/${selectedUser.profile_image}`}
                      className="driver-img"
                    />
                  ) : null}

                                    <button
                    className="btn-action"
                    onClick={handleSave}
                    disabled={Object.values(formErrors).some((e) => e)}
                  >
                    💾 Guardar
                  </button>
                </div>

                {/* PREVIEW GRANDE */}
                <div className="preview-section">
                  <img
                    src={
                      preview
                        ? preview
                        : selectedUser.profile_image
                        ? `${API_URL}/storage/${selectedUser.profile_image}`
                        : null
                    }
                    className="driver-img-large"
                  />
                </div>

              </div>

              <button className="btn-close" onClick={closeModal}>
                Cerrar
              </button>

            </div>
          </div>
        )}
      </main>
        </div>
      </div>
    </div>
  );
}

export default Users;