import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { API_URL } from "../config";
import "./css/Alert.css";
import Swal from "sweetalert2";

function Alerts() {

  const [alerts, setAlerts] = useState([]);
  const [lastCheck, setLastCheck] = useState(new Date());
  const shownAlerts = useRef(new Set());
  const lastId = useRef(null);

  useEffect(() => {
    fetchAlerts();

    const interval = setInterval(fetchAlerts, 10000); // cada 10s

    return () => clearInterval(interval);
  }, []);

  const showToast = (msg) => {
  Swal.fire({
    toast: true,
    position: "top-end",
    icon: "info",
    title: msg,
    showConfirmButton: false,
    timer: 3000,
  });
};

const fetchAlerts = async () => {
  try {
    const token = localStorage.getItem("token");

    const res = await axios.get(`${API_URL}/api/alerts`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    // 🔥 detectar nuevas alertas
res.data.forEach((alert) => {
  if (!shownAlerts.current.has(alert.id)) {
    showToast(alert.message);
    shownAlerts.current.add(alert.id);
  }
});

    setAlerts(res.data);
    setLastCheck(new Date());

  } catch (e) {
    console.error(e);
  }
};
  return (
    <div className="alerts-container">

      {alerts.map((a, i) => (
        <div key={i} className={`alert ${a.type}`}>
          {a.message}
        </div>
      ))}

    </div>
  );
}

export default Alerts;