import { useEffect, useState } from "react";
import axios from "axios";
import { API_URL } from "../config";
import "./Users.css";

function Users() {
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUsuario, setSelectedUsuario] = useState<any | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [formVisible, setFormVisible] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", role: "" });

  useEffect(() => {
    fetchUsuarios();
  }, []);

  const fetchUsuarios = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_URL}/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsuarios(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const deleteUsuario = async (id: number) => {
    if (window.confirm("¿Seguro que quieres eliminar este usuario?")) {
      try {
        const token = localStorage.getItem("token");
        await axios.delete(`${API_URL}/users/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        fetchUsuarios();
      } catch (e) {
        console.error(e);
      }
    }
  };

  const openDetail = (usuario: any) => {
    setSelectedUsuario(usuario);
    setModalVisible(true);
  };

  const closeDetail = () => {
    setSelectedUsuario(null);
    setModalVisible(false);
  };

  const openForm = (usuario?: any) => {
    if (usuario) {
      setFormData({ name: usuario.name, email: usuario.email, role: usuario.role });
    } else {
      setFormData({ name: "", email: "", role: "" });
    }
    setFormVisible(true);
  };

  const closeForm = () => {
    setFormVisible(false);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      if (selectedUsuario) {
        // Editar usuario
        await axios.put(`${API_URL}/users/${selectedUsuario.id}`, formData, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } else {
        // Crear usuario
        await axios.post(`${API_URL}/users`, formData, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }
      fetchUsuarios();
      closeForm();
      setSelectedUsuario(null);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="usuarios">
      <h1>👥 Listado de Usuarios</h1>
      <button className="btn-primary" onClick={() => openForm()}>
        ➕ Nuevo Usuario
      </button>

      {loading ? (
        <p>Cargando...</p>
      ) : usuarios.length === 0 ? (
        <div className="empty-container">
          <span className="empty-icon">📄</span>
          <p className="empty-text">No hay usuarios registrados</p>
        </div>
      ) : (
        <table className="usuarios-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Email</th>
              <th>Rol</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u.id} onClick={() => openDetail(u)}>
                <td>{u.id}</td>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>
                  <button className="btn-warning" onClick={() => openForm(u)}>
                    ✏️ Editar
                  </button>
                  <button className="btn-danger" onClick={() => deleteUsuario(u.id)}>
                    🗑️ Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Modal de detalle */}
      {modalVisible && selectedUsuario && (
        <div className="modal-overlay" onClick={closeDetail}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <h2>Detalle Usuario #{selectedUsuario.id}</h2>
            <p><strong>Nombre:</strong> {selectedUsuario.name}</p>
            <p><strong>Email:</strong> {selectedUsuario.email}</p>
            <p><strong>Rol:</strong> {selectedUsuario.role}</p>
            <button className="btn-close" onClick={closeDetail}>Cerrar</button>
          </div>
        </div>
      )}

      {/* Formulario de creación/edición */}
      {formVisible && (
        <div className="modal-overlay" onClick={closeForm}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <h2>{selectedUsuario ? "Editar Usuario" : "Nuevo Usuario"}</h2>
            <form onSubmit={handleFormSubmit}>
              <label>Nombre</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
              <label>Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
              <label>Rol</label>
              <input
                type="text"
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                required
              />
              <button type="submit" className="btn-primary">
                💾 Guardar
              </button>
              <button type="button" className="btn-close" onClick={closeForm}>
                Cancelar
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Users;