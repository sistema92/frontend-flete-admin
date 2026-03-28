import { useState } from "react";
import axios from "axios";
import { API_URL } from "../config";
import "./Login.css"; // Importamos el CSS
import truckLogo from "./assets/truck-logo.png"; // Importamos la imagen del logo

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    try {
      const res = await axios.post(`${API_URL}/login`, { email, password });
      localStorage.setItem("token", res.data.token);
      window.location.href = "/dashboard";
    } catch {
      alert("Credenciales inválidas");
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <img src={truckLogo} alt="Logo Fletes" className="login-logo" />
        <h2 className="login-title">Administrador de Fletes</h2>
        <input
          type="email"
          placeholder="Correo electrónico"
          className="login-input"
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="Contraseña"
          className="login-input"
          onChange={(e) => setPassword(e.target.value)}
        />
        <button className="login-button" onClick={handleLogin}>
          Ingresar
        </button>
        {/* <p className="login-link">¿Olvidaste tu contraseña?</p> */}
      </div>
    </div>
  );
}

export default Login;
