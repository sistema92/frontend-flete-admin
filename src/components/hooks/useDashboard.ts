// src/components/hooks/useDashboard.ts

import { useEffect, useRef, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../config";
import {
  statusLabels,
  statusColors,
  formatARS,
} from "../utils/dashboardHelpers";

export const useDashboard = () => {
  const navigate = useNavigate();

  // =========================
  // STATES
  // =========================

  const [user, setUser] = useState(null);
  const [movings, setMovings] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedMoving, setSelectedMoving] = useState(null);

  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [chatModalVisible, setChatModalVisible] = useState(false);
  const [createModalVisible, setCreateModalVisible] = useState(false);

  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");

  const [loadingMessages, setLoadingMessages] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState(false);

  const [originalAssignment, setOriginalAssignment] = useState(0);

  const [search, setSearch] = useState("");

  const [isEditing, setIsEditing] = useState(false);

  const [formErrors, setFormErrors] = useState({});

  const [lastMovingId, setLastMovingId] = useState(null);

  const [open, setOpen] = useState(false);

  const messagesEndRef = useRef(null);
  const previousIds = useRef(new Set());

  const [newMoving, setNewMoving] = useState({
    origen: "",
    destino: "",
    fecha: "",
    hora: "",
    descripcion: "",
  });

  // =========================
  // EFFECTS
  // =========================

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  useEffect(() => {
    const token = localStorage.getItem("token");

    axios
      .get(`${API_URL}/api/user/profile`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((res) => setUser(res.data))
      .catch((err) => console.error(err))
      .finally(() => {
        fetchMovings();
      });
  }, []);

  useEffect(() => {
    if (chatModalVisible && selectedMoving) {
      fetchMessages(selectedMoving.id);
    }
  }, [chatModalVisible, selectedMoving]);

  useEffect(() => {
    fetchMovings();

    const interval = setInterval(fetchMovings, 5000);

    return () => clearInterval(interval);
  }, []);

  // =========================
  // VALIDATIONS
  // =========================

  const validateAll = () => {
    const fields = ["origen", "destino", "fecha", "hora"];

    const newErrors = {};

    fields.forEach((field) => {
      const value = newMoving[field] || "";

      let error = "";

      switch (field) {
        case "origen":
          if (!value.trim()) {
            error = "El origen es obligatorio";
          }
          break;

        case "destino":
          if (!value.trim()) {
            error = "El destino es obligatorio";
          }
          break;

        case "fecha":
          if (!value.trim()) {
            error = "La fecha es obligatoria";
          }
          break;

        case "hora":
          if (!value.trim()) {
            error = "La hora es obligatoria";
          }
          break;
      }

      if (error) {
        newErrors[field] = error;
      }
    });

    setFormErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // =========================
  // FETCH
  // =========================

  const fetchMovings = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        `${API_URL}/api/movings/dashboard`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const newMovings = res.data.movings;

      const currentIds = new Set(
        newMovings.map((m) => m.id)
      );

      previousIds.current = currentIds;

      setMovings(newMovings);
      setDrivers(res.data.drivers);

    } catch (e) {
      console.error(e);

    } finally {
      setTimeout(() => {
        setLoading(false);
      }, 500);
    }
  };

  const fetchMessages = async (movingId) => {
    try {
      setLoadingMessages(true);

      const token = localStorage.getItem("token");

      const res = await axios.get(
        `${API_URL}/api/movings/${movingId}/messages`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessages(res.data);

    } catch (error) {
      console.error(error);

    } finally {
      setLoadingMessages(false);
    }
  };

  // =========================
  // CREATE
  // =========================

  const createMoving = async () => {
    try {
      if (!validateAll()) {
        Swal.fire(
          "Error",
          "Completa los campos obligatorios",
          "warning"
        );

        return;
      }

      const token = localStorage.getItem("token");

      await axios.post(
        `${API_URL}/api/register-moving`,
        newMoving,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      Swal.fire(
        "Éxito",
        "Flete creado",
        "success"
      );

      setCreateModalVisible(false);

      setNewMoving({
        origen: "",
        destino: "",
        fecha: "",
        hora: "",
        descripcion: "",
      });

      fetchMovings();

    } catch (e) {
      console.error(e);

      Swal.fire(
        "Error",
        "No se pudo crear",
        "error"
      );
    }
  };

  // =========================
  // CHAT
  // =========================

  const sendMessage = async () => {
    if (!newMessage.trim()) return;

    try {
      const token = localStorage.getItem("token");

      await axios.post(
        `${API_URL}/api/messages`,
        {
          moving_id: selectedMoving.id,
          message: newMessage,
          sender_type: "admin",
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setNewMessage("");

      fetchMessages(selectedMoving.id);

    } catch (error) {
      console.error(error);
    }
  };

  // =========================
  // MODALS
  // =========================

  const openDetail = (moving) => {
    setSelectedMoving(moving);

    setOriginalAssignment(
      moving.assignment_driver
    );

    setIsEditing(false);

    setDetailModalVisible(true);

    setFormErrors({});
  };

  const closeDetail = () => {
    setDetailModalVisible(false);
    setSelectedMoving(null);
  };

  // =========================
  // LOGOUT
  // =========================

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: "¿Cerrar sesión?",
      text: "¿Estás seguro?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí",
      cancelButtonText: "Cancelar",
    });

    if (!result.isConfirmed) return;

    try {
      const token = localStorage.getItem("token");

      await axios.post(
        `${API_URL}/api/logout`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

    } catch (e) {
      console.error(e);

    } finally {
      localStorage.removeItem("token");

      navigate("/", {
        replace: true,
      });
    }
  };

  // =========================
  // STATUS
  // =========================

  const updateStatus = async (
    id,
    newStatus
  ) => {
    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `${API_URL}/api/movings/${id}/status`,
        {
          status: newStatus,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return true;

    } catch (e) {
      console.error(e);

      return false;
    }
  };

  const handleUpdateStatus = async (
    id,
    status
  ) => {
    try {
      const result = await Swal.fire({
        title: "¿Estás seguro?",
        icon: "warning",
        showCancelButton: true,
      });

      if (!result.isConfirmed) return;

      const success = await updateStatus(
        id,
        status
      );

      if (!success) {
        throw new Error();
      }

      await fetchMovings();

      closeDetail();

    } catch (error) {
      console.error(error);
    }
  };

  // =========================
  // UPDATE
  // =========================

  const updateMoving = async (
    id,
    movingData
  ) => {
    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `${API_URL}/api/movings/${id}/cost`,
        {
          total_cost: movingData.total_cost,
          driver_id: movingData.driver_id,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      Swal.fire(
        "Éxito",
        "Flete actualizado",
        "success"
      );

      closeDetail();

      fetchMovings();

    } catch (error) {
      console.error(error);
    }
  };

  const updateMovingDashboard = async () => {
    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `${API_URL}/api/movings/${selectedMoving.id}/dashboard`,
        {
          origin_address:
            selectedMoving.origin_address,

          destination_address:
            selectedMoving.destination_address,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      Swal.fire(
        "Éxito",
        "Datos actualizados",
        "success"
      );

      setIsEditing(false);

      fetchMovings();

    } catch (error) {
      console.error(error);
    }
  };

  // =========================
  // FILTERS
  // =========================

  const groupedMovings = {
    pending: [],
    route: [],
    delivered: [],
    cancelled: [],
  };

  movings.forEach((m) => {
    const text = search.toLowerCase();

    const formattedDate = m.request_date
      ? new Date(m.request_date)
          .toLocaleDateString("es-AR")
      : "";

    const matches =
      m.origin_address
        ?.toLowerCase()
        .includes(text) ||

      m.destination_address
        ?.toLowerCase()
        .includes(text) ||

      m.info_user?.first_name
        ?.toLowerCase()
        .includes(text) ||

      m.info_user?.last_name
        ?.toLowerCase()
        .includes(text) ||

      formattedDate
        .toLowerCase()
        .includes(text);

    if (
      matches &&
      groupedMovings[m.status]
    ) {
      groupedMovings[m.status].push(m);
    }
  });

  // =========================
  // RETURN
  // =========================

  return {
    // states
    user,
    movings,
    drivers,
    loading,
    selectedMoving,
    detailModalVisible,
    messages,
    newMessage,
    chatModalVisible,
    messagesEndRef,
    loadingMessages,
    loadingStatus,
    originalAssignment,
    createModalVisible,
    search,
    isEditing,
    formErrors,
    lastMovingId,
    open,
    newMoving,
    groupedMovings,

    // setters
    setSearch,
    setNewMessage,
    setChatModalVisible,
    setCreateModalVisible,
    setSelectedMoving,
    setNewMoving,
    setIsEditing,

    // functions
    openDetail,
    closeDetail,
    fetchMessages,
    sendMessage,
    createMoving,
    handleLogout,
    handleUpdateStatus,
    updateMoving,
    updateMovingDashboard,

    // helpers
    statusLabels,
    statusColors,
    formatARS,
  };
};