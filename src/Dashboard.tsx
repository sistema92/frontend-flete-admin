import { useEffect, useState } from "react";
import axios from "axios";
import truckLogo from "./assets/truck-logo.png";
import "./Dashboard.css";
import { API_URL } from "../config";
import { Link } from "react-router-dom";

function Dashboard() {
    
    const [user, setUser] = useState(null);
    const [movings, setMovings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedMoving, setSelectedMoving] = useState(null);
    const [detailModalVisible, setDetailModalVisible] = useState(false);



  useEffect(() => {
    const token = localStorage.getItem("token");
    axios
      .get(`${API_URL}/user`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setUser(res.data));
      fetchMovings();
  }, []);

  const fetchMovings = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_URL}/movings`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMovings(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

    const openDetail = (item) => {
    setSelectedMoving(item);
    setDetailModalVisible(true);
  };

  const closeDetail = () => {
    setDetailModalVisible(false);
    setSelectedMoving(null);
  };


  const handleLogout = async () => {
    if (window.confirm("¿Estás seguro de que quieres cerrar sesión?")) {
      try {
        const token = localStorage.getItem("token");
        if (token) {
          await axios.post(`${API_URL}/logout`, {}, {
            headers: { Authorization: `Bearer ${token}` },
          });
        }
      } catch (e) {
        console.error(e);
      } finally {
        localStorage.clear();
        window.location.href = "/";
      }
    }
  };

  const updateStatus = async (id, newStatus) => {
  try {
    const token = localStorage.getItem("token");
    await axios.put( `${API_URL}/movings/${id}`, 
      { status: newStatus },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    fetchMovings(); // refresca listado
    closeDetail();
  } catch (e) {
    console.error(e);
  }
};

const deleteMoving = async (id) => {
  if (window.confirm("¿Seguro que quieres eliminar este flete?")) {
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API_URL}/movings/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchMovings();
      closeDetail();
    } catch (e) {
      console.error(e);
    }
  }
};


  

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <img src={truckLogo} alt="Logo Fletes" className="sidebar-logo" />
          <h2>Fletes Admin</h2>
        </div>
       <nav className="sidebar-nav">
        <ul>
          <li><Link to="/">🏠 Inicio</Link></li>
          <li><Link to="/movings">🚚 Fletes</Link></li>
          <li><Link to="/clients">👤 Clientes</Link></li>
          <li><Link to="/reports">📊 Reportes</Link></li>
          <li><Link to="/users">👥 Usuarios</Link></li>
          <li><Link to="/settings">⚙️ Configuración</Link></li>
          <li onClick={handleLogout} className="logout">🔒 Cerrar Sesión</li>
        </ul>
      </nav>

      </aside>

      {/* Contenido principal */}
      <main className="main-content">

        <h1>Bienvenido {user ? user.name : "..."}</h1>
        <p>Listado de fletes:</p>

        {loading ? (
          <p>Cargando...</p>
        ) : movings.length === 0 ? (
          <div className="empty-container">
            <span className="empty-icon">📄</span>
            <p className="empty-text">No hay registros para mostrar</p>
          </div>
        ) : (
           <div className="cards-container">
            {movings.map((item) => (
              <div
                key={item.id}
                className="card"
                onClick={() => openDetail(item)}
              >
                <div className="card-header">
                  <div
                    className="indicator"
                    style={{ backgroundColor: statusColors[item.status] }}
                  />
                  <span className="card-id">ORDEN #{item.id}</span>
                  <span className="chevron">›</span>
                </div>

                <div className="address-row">
                  <span className="icon">📍</span>
                  <span className="address-text">{item.origin_address}</span>
                </div>
                <div className="address-row">
                  <span className="icon">🏁</span>
                  <span className="address-text">{item.destination_address}</span>
                </div>

                <div className="card-footer">
                  <span className="date-text">📅 {item.request_date}</span>
                  <div
                    className="status-tag"
                    style={{ backgroundColor: statusColors[item.status] + "20" }}
                  >
                    <span style={{ color: statusColors[item.status] }}>
                      {statusLabels[item.status].toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

        )}

     {/* Modal de detalle */}

    {detailModalVisible && selectedMoving && (
        <div className="modal-overlay" onClick={closeDetail}>
            <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">Detalle de Orden #{selectedMoving.id}</h2>
            <p><strong>Origen:</strong> {selectedMoving.origin_address}</p>
            <p><strong>Destino:</strong> {selectedMoving.destination_address}</p>
            <p><strong>Fecha:</strong> {selectedMoving.request_date}</p>
            <p><strong>Estado:</strong> {statusLabels[selectedMoving.status]}</p>

            {/* Acciones */}
            <div className="modal-actions">
                <button
                className="btn-action"
                onClick={() => updateStatus(selectedMoving.id, "completed")}
                >
                ✅ Marcar como Completado
                </button>
                <button
                className="btn-action warning"
                onClick={() => updateStatus(selectedMoving.id, "cancelled")}
                >
                ❌ Cancelar Flete
                </button>
                <button
                className="btn-action danger"
                onClick={() => deleteMoving(selectedMoving.id)}
                >
                🗑️ Eliminar
                </button>
            </div>

            <button className="btn-close" onClick={closeDetail}>Cerrar</button>
            </div>
        </div>  
    )}



      </main>
    </div>
  );
}

export default Dashboard;


// Puedes definir colores y etiquetas de estado
const statusColors = {
  pending: "#FF9500",
  completed: "#34C759",
  cancelled: "#FF3B30",
};

const statusLabels = {
  pending: "Pendiente",
  completed: "Completado",
  cancelled: "Cancelado",
};
