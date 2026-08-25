import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginRequest } from "../../services/authService";
import "../../../css/Login.css";
import truckLogo from "../../../assets/truck-logo.png";

function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validate = () => {
    const newErrors = {};

    if (!form.email) {
      newErrors.email = "El correo es obligatorio";
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      newErrors.email = "Formato de correo inválido";
    }

    if (!form.password) {
      newErrors.password = "La contraseña es obligatoria";
    }

    return newErrors;
  };

  const handleLogin = async () => {
    const validationErrors = validate();

    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);

    try {
      const data = await loginRequest(form);

      localStorage.setItem("token", data.token);

      navigate("/dashboard");
    } catch (err) {
      setErrors({
        general: err.response?.data?.message || "Error en el servidor",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") handleLogin();
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <img src={truckLogo} alt="Logo Fletes" className="login-logo" />

        <h2 className="login-title">Administrador</h2>

        {errors.general && (
          <div className="login-error">
            {errors.general}
          </div>
        )}

        <input
          type="email"
          name="email"
          placeholder="Correo electrónico"
          className="login-input"
          value={form.email}
          onChange={handleChange}
          onKeyDown={handleKeyPress}
        />

        {errors.email && (
          <div className="field-error">
            {errors.email}
          </div>
        )}

        <div className="password-container">
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Contraseña"
            className="login-input"
            value={form.password}
            onChange={handleChange}
            onKeyDown={handleKeyPress}
          />

          <button
            type="button"
            className="toggle-password"
            onClick={() => setShowPassword(!showPassword)}
          >
           {showPassword ? (
              // 👁️ Ojo cerrado
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-5.52 0-10-4.48-10-10 0-2.21.72-4.25 1.94-5.94M1 1l22 22"/>
              </svg>
            ) : (
              // 👁️ Ojo abierto
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
            )}
          </button>
        </div>

        {errors.password && (
          <div className="field-error">
            {errors.password}
          </div>
        )}

        <button
          className={`login-button ${loading ? "loading" : ""}`}
          onClick={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <span className="spinner"></span>
          ) : (
            "Ingresar"
          )}
        </button>
      </div>
    </div>
  );
}

export default Login;