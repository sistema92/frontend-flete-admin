import { NavLink, useNavigate } from "react-router-dom";
import truckLogo from "../../assets/truck-logo.png";
import Swal from "sweetalert2";
import axios from "axios";
import { API_URL } from "../config";
import "../../css/sidebar.css";

export default function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: "¿Cerrar sesión?",
      text: "¿Estás seguro de que quieres cerrar sesión?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#007aff",
      cancelButtonColor: "#d33",
      confirmButtonText: "Sí, cerrar sesión",
      cancelButtonText: "Cancelar",
    });

    if (result.isConfirmed) {
      try {
        const token = localStorage.getItem("token");

        if (token) {
          await axios.post(
            `${API_URL}/api/logout`,
            {},
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );
        }

        Swal.fire({
          title: "Sesión cerrada",
          text: "Has cerrado sesión correctamente.",
          icon: "success",
          timer: 2000,
          showConfirmButton: false,
        });

      } catch (e) {
        console.error(e);

        Swal.fire({
          title: "Error",
          text: "No se pudo cerrar sesión",
          icon: "error",
        });

      } finally {
        localStorage.removeItem("token");

        navigate("/", {
          replace: true,
        });
      }
    }
  };

  return (
   <aside className="sidebar">

  <div className="sidebar-header">
    <img src={truckLogo} alt="Logo" className="sidebar-logo" />
    <h2>Fletes Admin</h2>
  </div>

  <nav className="sidebar-nav">
    <ul>
      <li>
        <NavLink to="/movings">Fletes</NavLink>
      </li>

      <li>
        <NavLink to="/reports">Reportes</NavLink>
      </li>

      <li>
        <NavLink to="/drivers">Conductores</NavLink>
      </li>

      <li>
        <NavLink to="/users">Usuarios</NavLink>
      </li>

      <li onClick={handleLogout}>
        Cerrar sesión
      </li>
    </ul>
  </nav>

  <div className="sidebar-footer">
    <div>🟢 API Online</div>
    <div>🔌 WebSocket conectado</div>
    <div>🕒 {new Date().toLocaleTimeString()}</div>
    <div>📦 Backend v1.0.0</div>
  </div>

</aside>
  );
}