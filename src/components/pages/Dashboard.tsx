import { useEffect, useState, useRef } from "react";
import axios from "axios";
import "../../css//Dashboard.css";
import { API_URL } from "../config";
import Swal from "sweetalert2";
import { statusLabels, statusColors, formatARS,statusOrder  } from "../utils/dashboardHelpers";
import Alerts from "../../Alerts";
import Sidebar from "../layout/Sidebar";
import { getMovings, getMessages, sendMessageService, updateStatusService, updateMovingService, createMovingService, getUserProfile} from "../services/dashboardService";


function Dashboard() {
    
    const [user, setUser] = useState(null);
    const [movings, setMovings] = useState([]);
    const [drivers, setDrivers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedMoving, setSelectedMoving] = useState(null);
    const [detailModalVisible, setDetailModalVisible] = useState(false);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [chatModalVisible, setChatModalVisible] = useState(false);
    const messagesEndRef = useRef(null);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [loadingStatus, setLoadingStatus] = useState(false);
    const [originalAssignment, setOriginalAssignment] = useState(0);
    const [createModalVisible, setCreateModalVisible] = useState(false);
    const [search, setSearch] = useState("");
    const [isEditing, setIsEditing] = useState(false);
    const [formErrors, setFormErrors] = useState({});
    const [lastMovingId, setLastMovingId] = useState(null);

    const [open, setOpen] = useState(false);
    const previousIds = useRef(new Set());lastMovingId


    const [newMoving, setNewMoving] = useState({
      origen: "",
      destino: "",
      fecha: "",
      hora: "",
      descripcion: "",
    });
    

    useEffect(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);


      const validateAll = () => {
        const fields = [
          "origen",
          "destino",
          "fecha",
          "hora"
        ];

        const newErrors = {};

        fields.forEach((field) => {
          const value = newMoving[field] || "";
          let error = "";

          switch (field) {
            case "origen":
              if (!value.trim()) error = "El origen es obligatorio";
              break;

            case "destino":
              if (!value.trim()) error = "El destino es obligatorio";
              break;

            case "fecha":
              if (!value.trim()) error = "La fecha es obligatoria";
              break;

            case "hora":
              if (!value.trim()) error = "La hora es obligatoria";
              break;
          }

          

          if (error) newErrors[field] = error;
  });

  setFormErrors(newErrors);
  return Object.keys(newErrors).length === 0;
};


const createMoving = async () => {
  try {

     if (!validateAll()) {
        Swal.fire("Error", "Completa los campos obligatorios", "warning");
        return;
      }

      await createMovingService(newMoving);

      Swal.fire("Éxito", "Flete creado", "success");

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
    console.error(e.response?.data || e);
    Swal.fire("Error", "No se pudo crear", "error");
  }
};


    const fetchMessages = async (movingId) => {
      try {

        setLoadingMessages(true);
        
        const data = await getMessages(movingId);

        setMessages(data);
      
      } catch (error) {
        console.error(error);
      } finally {
        setLoadingMessages(false);
      }
    };

    const sendMessage = async () => {
      if (!newMessage.trim()) return;
      try {


        await sendMessageService({
          moving_id: selectedMoving.id,
          message: newMessage,
          sender_type: "admin",
        });


        setNewMessage("");
        fetchMessages(selectedMoving.id);
      } catch (error) {
        console.error(error);
      }
    };


useEffect(() => {
  const fetchData = async () => {
    try {

      const data = await getUserProfile();

      setUser(data);
    } catch (err) {
      console.error("Error fetching user profile:", err);
    } finally {
      fetchMovings();
    }
  };

  fetchData();
}, []);
  


    // Cargar mensajes una sola vez al abrir el modal
    useEffect(() => {
      if (chatModalVisible && selectedMoving) {
        fetchMessages(selectedMoving.id);
      }
    }, [chatModalVisible, selectedMoving]);


    const fetchMovings = async () => {
      try {
            const data = await getMovings();
            const newMovings = data?.movings ?? data?.data?.movings ?? [];
            const newDrivers = data?.drivers ?? data?.data?.drivers ?? [];

            // 🔥 DETECTAR NUEVOS FLETES (PRO)
            const currentIds = new Set(newMovings.map((m) => m.id));

            newMovings.forEach((moving) => {
              if (!previousIds.current.has(moving.id)) {
                // evitar alertas al cargar por primera vez
                if (previousIds.current.size > 0) {
                  
                }
              }
            });

            // actualizar referencia
            previousIds.current = currentIds;

            setMovings(newMovings);
            setDrivers(newDrivers);

          } catch (e) {
            console.error(e);
          } finally {
            setTimeout(() => setLoading(false), 500);
          }
    };

    
    useEffect(() => {
      fetchMovings();

      const interval = setInterval(fetchMovings, 5000); // cada 5s

      return () => clearInterval(interval);
    }, []);

      // 🔥 ABRIR MODAL
    const openDetail = (moving) => {
      setSelectedMoving(moving);
      setOriginalAssignment(moving.assignment_driver);
      setIsEditing(false);
      setDetailModalVisible(true);
      setFormErrors({});
    };

    const closeDetail = () => {
      setDetailModalVisible(false);
      setSelectedMoving(null);
    };

;

// 🔥 ACTUALIZAR ESTADO (API)
const updateStatus = async (id, newStatus) => {
  try {

     await updateStatusService(id, newStatus);

    return true;
  } catch (e) {
    console.error("ERROR API:", e.response?.data || e);
    return false;
  }
};


  // 🔥 MANEJO DE ESTADO CON CONFIRMACIÓN
const handleUpdateStatus = async (id, status) => {
  try {
    console.log("CLICK estado:", status);

    const statusText = {
      route: "poner en ruta",
      delivered: "marcar como completado",
      cancelled: "cancelar",
    };

    const result = await Swal.fire({
      title: "¿Estás seguro?",
      text: `Vas a ${statusText[status] || "cambiar el estado"} del flete`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: status === "cancelled" ? "#d33" : "#3085d6",
      cancelButtonText: "No",
      confirmButtonText: "Sí, confirmar",
    });

    if (!result.isConfirmed) return;

    Swal.fire({
      title: "Procesando...",
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
    });

    const success = await updateStatus(id, status);

    if (!success) throw new Error("Error actualizando");

    // 🔥 ACTUALIZACIÓN INMEDIATA
    setSelectedMoving((prev) => ({
      ...prev,
      status: status,
    }));

    await fetchMovings();

    Swal.fire({
      toast: true,
      position: "top-end",
      icon: "success",
      title: "Estado actualizado",
      showConfirmButton: false,
      timer: 2000,
    });

    closeDetail();

  } catch (error) {
    console.error(error);

    Swal.fire({
      icon: "error",
      title: "Error",
      text: "No se pudo actualizar el estado",
    });

  } finally {
    Swal.close();
  }
};

    const deleteMoving = async (id) => {
      if (window.confirm("¿Seguro que quieres eliminar este flete?")) {
        try {
          const token = localStorage.getItem("token");
          await axios.delete(`${API_URL}/api/movings/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          fetchMovings();
          closeDetail();
        } catch (e) {
          console.error(e);
        }
      }
    };


  const updateMoving = async (id, movingData) => {
    try {

      await updateMovingService(id, movingData);

        Swal.fire("Éxito", "Flete actualizado correctamente", "success");
      closeDetail();

      // refrescar la lista de movings después de actualizar
      fetchMovings();

    } catch (error) {
      console.error(error);
      alert("Error al actualizar la orden");
    }
  };

  const updateMovingDashboard = async () => {
  try {
    const token = localStorage.getItem("token");

    await axios.put(
      `${API_URL}/api/movings/${selectedMoving.id}/dashboard`,
      {
        origin_address: selectedMoving.origin_address,
        destination_address: selectedMoving.destination_address
      },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    Swal.fire("Éxito", "Datos actualizados", "success");

    setIsEditing(false);
    fetchMovings();

  } catch (error) {
    console.error(error);
    Swal.fire("Error", "No se pudo actualizar", "error");
  }
};


const filteredMovings = movings.filter((m) => {
  const text = search.toLowerCase();

  // formatear fecha
  const formattedDate = m.request_date
    ? new Date(m.request_date).toLocaleDateString("es-AR")
    : "";

  return (
    m.origin_address?.toLowerCase().includes(text) ||
    m.destination_address?.toLowerCase().includes(text) ||
    m.info_user?.first_name?.toLowerCase().includes(text) ||
    m.info_user?.last_name?.toLowerCase().includes(text) ||
    m.status?.toLowerCase().includes(text) ||
    formattedDate.toLowerCase().includes(text) ||
    m.id.toString().includes(text)
  );
});

const sortedMovings = [...filteredMovings].sort(
  (a, b) => statusOrder[a.status] - statusOrder[b.status]
);


const groupedMovings = {
  pending: [],
  route: [],
  delivered: [],
  cancelled: [],
};

filteredMovings.forEach((m) => {
  if (groupedMovings[m.status]) {
    groupedMovings[m.status].push(m);
  }
});


  return (

    <div className="dashboard-layout">
        <div className="dashboard">
        <Alerts />
     
      {/* Sidebar */}
             
            <Sidebar />
      {/* Contenido principal */}
   <main className="main-content">
   
{/* HEADER */}
<div className="top-bar">

  <div className="top-left">
    <h1>Fletes</h1>

    <div className="top-actions">
      <input
        className="search-input"
        placeholder="🔍 Buscar por nombre, dirección o fecha..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <button
        className="btn btn-primary"
        onClick={() => setCreateModalVisible(true)}
      >
        + Nuevo
      </button>
    </div>
  </div>

</div>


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
): movings.length === 0 ? (
    <div className="empty-container">
        <p className="empty-text">No se encontraron resultados 🔍</p>
    </div>
    
  ) : (

    
    
   <div className="board">
  {Object.keys(groupedMovings).map((status) => (
    <div key={status} className="column">
      
      <h3
        className="column-title"
        style={{ color: statusColors[status] }}
      >
        {statusLabels[status]} ({groupedMovings[status].length})
      </h3>

      {groupedMovings[status].length === 0 ? (
        <p className="empty-column">Sin registros</p>
      ) : (
        groupedMovings[status].map((item) => (
         <div
  key={item.id}
  className="card"
  onClick={() => openDetail(item)}
  style={{
    borderLeftColor: statusColors[item.status],
  }}
>
  <div className="card-top">
    <span className="order-id">
      ORDEN #{item.id}
    </span>

      <span >
    
    </span>

    

    <div
      className="status-pill"
      style={{
        background: statusColors[item.status] + "20",
        color: statusColors[item.status],
      }}
    >
      {statusLabels[item.status]}
    </div>
  </div>

  <div className="client-row">
    <span className="client-name">
      👤 {item.info_user?.first_name} {item.info_user?.last_name}
    </span>
  </div>

  <div className="card-route">
    <div className="route-item">
      <span>📍</span>
      <span>{item.origin_address}</span>
    </div>

    <div className="route-item">
      <span>🏁</span>
      <span>{item.destination_address}</span>
    </div>
  </div>

<div className="card-alerts">

  
  {item.assignment_driver != 1  ? (
    <div className="alert-badge warning">
       ⚠️ Sin chofer
    </div>
  ) : (
    <div className="alert-badge success">
      ✅ 🚛Chofer asignado
    </div>
  )}

  {!item.total_cost  ? (
    <div className="alert-badge danger">
      💰 Sin precio
    </div>
  ) : (
    <div className="alert-badge success">
      💵 {formatARS(item.total_cost)}
    </div>
  )}

</div>

  <div className="card-bottom">
    <span className="date">
      📅 {new Date(item.request_date).toLocaleDateString("es-AR")}
    </span>

    <button
      className="chat-btn"
      onClick={(e) => {
        e.stopPropagation();
        setSelectedMoving(item);
        fetchMessages(item.id);
        setChatModalVisible(true);
      }}
    >
      💬
    </button>
  </div>
</div>
        ))
      )}
    </div>
  ))}
</div>
      
      
      )}


        {/* Modal de chat */}
        {chatModalVisible  && (
          <div className="modal-overlay" onClick={() => setChatModalVisible(false)}>
            <div className="modal-container chat-modal" onClick={(e) => e.stopPropagation()}>
              <h2 className="modal-title">Chat de la mudanza #{selectedMoving.id}</h2>

            <div className="chat-messages">
          {loadingMessages ? (
            <div className="loading">Cargando mensajes...</div>
          ) : (
            <>
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`message-bubble ${
                    msg.sender_type === "user" ? "user-message" : "admin-message"
                  }`}
                >
                  {msg.message}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>



        <div className="chat-input-row d-flex">
          <input
            type="text"
            className="form-control me-2"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Escribí un mensaje..."
          />
          <button className="btn btn-primary chat-send" onClick={sendMessage}>
            Enviar
          </button>
        </div>

        <button className="btn-close" onClick={() => setChatModalVisible(false)}>Cerrar</button>
      </div>
    </div>

  )}

  {createModalVisible && (
  <div className="modal-overlay" onClick={() => setCreateModalVisible(false)}>
    <div className="modal-container" onClick={(e) => e.stopPropagation()}>
      
      <h2>Nuevo Flete</h2>

      <div className="modal-form">

      <div className="form-group">
      <label>Origen</label>

              <input
                    placeholder="Ingrese el origen"
                    value={newMoving.origen || ""}
                    onChange={(e) => {
                      const value = e.target.value;

                      setNewMoving({ ...newMoving, origen: value });
                    }}

                    className={formErrors.origen ? "input error-input" : "input"}
                  />

              {formErrors.origen && <span className="error">{formErrors.origen}</span>}

            </div> 

         <div className="form-group">
          <label>Destino</label>

            <input
                                placeholder="Ingrese el destino"
                                value={newMoving.destino || ""}
                                onChange={(e) => {
                                  const value = e.target.value;

                                  setNewMoving({ ...newMoving, destino: value });
                                }}

                                className={formErrors.destino ? "input error-input" : "input"}
                              />

                          {formErrors.destino && <span className="error">{formErrors.destino}</span>}
            </div>

              <div className="form-group">
              <label>Fecha</label>

            <input
                                placeholder="Ingrese la fecha"
                                type="date"
                                value={newMoving.fecha || ""}
                                onChange={(e) => {
                                  const value = e.target.value;

                                  setNewMoving({ ...newMoving, fecha: value });
                                }}

                                className={formErrors.fecha ? "input error-input" : "input"}
                              />

                          {formErrors.fecha && <span className="error">{formErrors.fecha}</span>}

              </div>

              <div className="form-group">
              <label>Hora</label>

                <input
                    placeholder="Ingrese la hora"
                    type="time"
                    value={newMoving.hora || ""}
                    onChange={(e) => {
                      const value = e.target.value;

                      setNewMoving({ ...newMoving, hora: value });
                    }}

                    className={formErrors.hora ? "input error-input" : "input"}
                  />

              {formErrors.hora && <span className="error">{formErrors.hora}</span>}
              </div>


          <div className="form-group">
          <label>Descripción</label>

          <textarea
            placeholder="Ingrese la descripción"
            value={newMoving.descripcion}
            onChange={(e) =>
              setNewMoving({ ...newMoving, descripcion: e.target.value })
            }
          />
          </div>

        <button className="btn btn-primary btn-save" onClick={createMoving}>
          💾 Crear Flete
        </button>

      </div>

      <button className="btn-close" onClick={() => setCreateModalVisible(false)}>
        Cerrar
      </button>

    </div>
  </div>
)}

{detailModalVisible && (
  <div className="modal-overlay" onClick={closeDetail}>
    <div className="modal-container" onClick={(e) => e.stopPropagation()}>
      
      <h2 className="modal-title">
        Detalle de Orden #{selectedMoving.id}
      </h2>

        <p>
          <strong>Nombre:</strong>{" "}
          {selectedMoving.info_user?.first_name}{" "}
          {selectedMoving.info_user?.last_name}
        </p>

        <p>
          <label>
            <strong>Origen:</strong>
            {isEditing ? (
              <input
                value={selectedMoving.origin_address || ""}
                onChange={(e) =>
                  setSelectedMoving({
                    ...selectedMoving,
                    origin_address: e.target.value,
                  })
                }
              />
            ) : (
              <span> {selectedMoving.origin_address}</span>
            )}
          </label>
        </p>
        

        <p>
          <label>
            <strong>Destino:</strong>
            {isEditing ? (
              <input
                value={selectedMoving.destination_address || ""}
                onChange={(e) =>
                  setSelectedMoving({
                    ...selectedMoving,
                    destination_address: e.target.value,
                  })
                }
              />
            ) : (
              <span> {selectedMoving.destination_address}</span>
            )}
          </label>
        </p>

      <p><strong>Telefono:</strong> {selectedMoving.info_user?.phone}</p>
      <p><strong>Fecha:</strong>{" "}
        {new Date(selectedMoving.request_date).toLocaleDateString("es-AR")}
      </p>
      {originalAssignment == 1 ? (
        <p className="price">
          <strong>Precio:</strong> {formatARS(selectedMoving.total_cost)}
        </p>
        ) : null}

      {(() => {
        const assignedDriver =
          (selectedMoving.drivers && selectedMoving.drivers.length > 0
            ? selectedMoving.drivers[0]
            : null) ||
          drivers.find((d) => d.id == selectedMoving.driver_id) ||
          null;

        const isLocked = originalAssignment == 1;

        return (
          <div className="modal-form">
            {selectedMoving.status === "pending" ? (
              <>
            {originalAssignment != 1 && (
              <label>
                Precio:
                <input
                  type="text"
                  value={selectedMoving.total_cost || ""}
                  onChange={(e) =>
                    setSelectedMoving({
                      ...selectedMoving,
                      total_cost: e.target.value,
                    })
                  }
                />
              </label>
              )}

                <label>
                  Chofer:
                  {isLocked ? (
                    <div className="driver-info">
                      <p><strong>Nombre:</strong> {assignedDriver?.name} {assignedDriver?.lastname}</p>
                      <p><strong>Teléfono:</strong> {assignedDriver?.phone}</p>
                    </div>
                  ) : (
                    <>
                      <p>No hay chofer asignado</p>
                      <select
                        value={selectedMoving.driver_id || ""}
                        onChange={(e) =>
                          setSelectedMoving({
                            ...selectedMoving,
                            driver_id: e.target.value,
                          })
                        }
                      >
                        <option value="">Seleccione un chofer</option>
                        {drivers.map((driver) => (
                          <option key={driver.id} value={driver.id}>
                            {driver.name} {driver.lastname}
                          </option>
                        ))}
                      </select>
                    </>
                  )}
                </label>

               <div className="form-actions">
                  {!(isLocked && selectedMoving.total_cost) && (
                    <>
                      <p className="form-hint">
                        💡 Guarda los cambios antes de continuar
                      </p>

                      <button
                        className="btn btn-primary btn-save"
                        onClick={() =>
                          updateMoving(selectedMoving.id, selectedMoving)
                        }
                      >
                        💾 Guardar cambios
                      </button>
                    </>
                  )}


              {!isEditing ? (
                <button className="btn btn-info" onClick={() => setIsEditing(true)}>
                  ✏️ <span>Editar</span>
                </button>
              ) : (
                <>
                  <button className="btn btn-primary" onClick={updateMovingDashboard}>
                    💾 <span>Guardar</span>
                  </button>

                  <button className="btn btn-ghost" onClick={() => setIsEditing(false)}>
                    Cancelar
                  </button>
                </>
              )}

    </div>


              </>
            ) : (
              assignedDriver && (
                <div className="driver-info">
                  <p><strong>Nombre:</strong> {assignedDriver.name} {assignedDriver.lastname}</p>
                  <p><strong>Teléfono:</strong> {assignedDriver.phone}</p>
                </div>
              )
            )}
          </div>
        );
      })()}

      {/* 🔥 ACCIONES */}
      <div className="modal-actions">
        {selectedMoving.status === "pending" && (
          <>
            <button
              className="btn btn-primary"
              disabled={
                (!selectedMoving.driver_id && originalAssignment !== 1)
                || loadingStatus
              }
              onClick={() => {
                console.log("CLICK EN RUTA", selectedMoving);
                handleUpdateStatus(selectedMoving.id, "route");
              }}
            >
              {loadingStatus ? "⏳ Procesando..." : "🚚 En Ruta"}
            </button>

            <button
              className="btn btn-danger"
              disabled={loadingStatus}
              onClick={() =>
                handleUpdateStatus(selectedMoving.id, "cancelled")
              }
            >
              {loadingStatus ? "⏳ Procesando..." : "❌ Cancelar Flete"}
            </button>
          </>
        )}

        {selectedMoving.status === "route" && (
          <>
            <button
              className="btn btn-primary"
              disabled={loadingStatus}
              onClick={() =>
                handleUpdateStatus(selectedMoving.id, "delivered")
              }
            >
              {loadingStatus ? "⏳ Procesando..." : "✅ Completar Flete"}
            </button>

            <button
              className="btn btn-danger"

              disabled={loadingStatus}
              onClick={() =>
                handleUpdateStatus(selectedMoving.id, "cancelled")
              }
            >
              {loadingStatus ? "⏳ Procesando..." : "❌ Cancelar Flete"}
            </button>
          </>
        )}

        {selectedMoving.status === "delivered" && (
          <p style={{ color: "green", fontWeight: "bold" }}>
            ✔️ Flete completado
          </p>
        )}

        {selectedMoving.status === "cancelled" && (
          <p style={{ color: "red", fontWeight: "bold" }}>
            ❌ Flete cancelado
          </p>
        )}
      </div>

      <button className="btn-close" onClick={closeDetail}>
        Cerrar
      </button>
    </div>
  </div>
)}

       </main>

        </div>
            


  </div>
  );
}

export default Dashboard;
