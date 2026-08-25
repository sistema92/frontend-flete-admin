import { useState } from "react";
import Swal from "sweetalert2";
import Sidebar from "../layout/Sidebar";
import "../../css/Driver.css";
import { API_URL } from "../config";


import { useDrivers } from "../hooks/useDrivers";

function Drivers() {
  const {
    drivers,
    loading,

    fetchDrivers,

    saveDriver,
    deleteDriver,

    addTruck,
    deleteTruck,
  } = useDrivers();

  const [selectedDriver, setSelectedDriver] = useState<any>(null);

  const [modalVisible, setModalVisible] = useState(false);

  const [search, setSearch] = useState("");

  const [preview, setPreview] = useState<string | null>(null);

  const [truckPreview, setTruckPreview] = useState<string | null>(null);

  const [formErrors, setFormErrors] = useState<any>({});

  const [truckFormErrors, setTruckFormErrors] = useState<any>({});

  const [truckForm, setTruckForm] = useState({
    tuition: "",
    model: "",
    brand: "",
    vehicle_type: "Camioneta",
    profile_image: null as File | null,
  });

  // ======================
  // MODAL
  // ======================

  const openModal = (driver: any = null) => {
    setSelectedDriver(
      driver || {
        name: "",
        lastname: "",
        document: "",
        license: "",
        email: "",
        phone: "",
        address: "",
      }
    );

    setModalVisible(true);

    setFormErrors({});
  };

  const closeModal = () => {
    setModalVisible(false);

    setSelectedDriver(null);

    setPreview(null);

    setTruckPreview(null);
  };

  // ======================
  // VALIDATIONS
  // ======================

  const validateField = (field: string, value: string) => {
  let error = "";

  switch (field) {
    case "name":
      if (!value.trim()) error = "Nombre obligatorio";
      break;

    case "lastname":
      if (!value.trim()) error = "Apellido obligatorio";
      break;

    case "phone":
      if (!value.trim()) error = "Teléfono obligatorio";
      break;
  }

  setFormErrors((prev: any) => ({
    ...prev,
    [field]: error,
  }));
};

const validateTruckField = (
  field: string,
  value: string
) => {
  let error = "";

  switch (field) {
    case "tuition":
      if (!value.trim())
        error = "Matrícula obligatoria";
      break;

    case "brand":
      if (!value.trim())
        error = "Marca obligatoria";
      break;

    case "model":
      if (!value.trim())
        error = "Modelo obligatorio";
      break;
  }

  setTruckFormErrors((prev: any) => ({
    ...prev,
    [field]: error,
  }));
};

  const validateAll = () => {
    const fields = ["name", "lastname", "phone"];

    const newErrors: any = {};

    fields.forEach((field) => {
      const value = selectedDriver[field] || "";

      let error = "";

      switch (field) {
        case "name":
          if (!value.trim()) error = "Nombre obligatorio";
          break;

        case "lastname":
          if (!value.trim()) error = "Apellido obligatorio";
          break;

        case "phone":
          if (!value.trim()) error = "Teléfono obligatorio";
          break;
      }

      if (error) newErrors[field] = error;
    });

    setFormErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const validateAllTruck = () => {
    const fields = ["tuition", "brand", "model"];

    const newErrors: any = {};

    fields.forEach((field) => {
      const value = truckForm[field as keyof typeof truckForm] || "";

      let error = "";

      switch (field) {
        case "tuition":
          if (!value.toString().trim())
            error = "Matrícula obligatoria";
          break;

        case "brand":
          if (!value.toString().trim()) error = "Marca obligatoria";
          break;

        case "model":
          if (!value.toString().trim()) error = "Modelo obligatorio";
          break;
      }

      if (error) newErrors[field] = error;
    });

    setTruckFormErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // ======================
  // SAVE DRIVER
  // ======================

  const handleSave = async () => {
    try {
      if (!validateAll()) {
        Swal.fire(
          "Error",
          "Completa los campos obligatorios",
          "warning"
        );

        return;
      }

      await saveDriver(selectedDriver);

      Swal.fire("Conductor guardado", "", "success");

      fetchDrivers();

      closeModal();
    } catch (error) {
      console.error(error);

      Swal.fire("Error", "No se pudo guardar", "error");
    }
  };

  // ======================
  // ADD TRUCK
  // ======================

  const handleAddTruck = async () => {
    try {
      if (!validateAllTruck()) {
        Swal.fire(
          "Error",
          "Completa los campos obligatorios",
          "warning"
        );

        return;
      }

      await addTruck({
        ...truckForm,
        driver_id: selectedDriver.id,
      });

      Swal.fire("Vehículo agregado", "", "success");

      setTruckForm({
        tuition: "",
        model: "",
        brand: "",
        vehicle_type: "Camioneta",
        profile_image: null,
      });

      setTruckPreview(null);

      fetchDrivers();
    } catch (error) {
      console.error(error);

      Swal.fire("Error", "No se pudo agregar", "error");
    }
  };

  // ======================
  // DELETE DRIVER
  // ======================

  const handleDelete = async (id: number) => {
    const result = await Swal.fire({
      title: "¿Eliminar conductor?",
      icon: "warning",
      showCancelButton: true,
    });

    if (!result.isConfirmed) return;

    try {
      await deleteDriver(id);

      Swal.fire("Eliminado", "", "success");

      fetchDrivers();
    } catch {
      Swal.fire("Error", "No se pudo eliminar", "error");
    }
  };

  // ======================
  // DELETE TRUCK
  // ======================

  const handleDeleteTruck = async (id: number) => {
    const confirm = await Swal.fire({
      title: "¿Eliminar vehículo?",
      icon: "warning",
      showCancelButton: true,
    });

    if (!confirm.isConfirmed) return;

    try {
      await deleteTruck(id);

      Swal.fire("Eliminado", "", "success");

      fetchDrivers();
    } catch {
      Swal.fire("Error", "No se pudo eliminar", "error");
    }
  };

  // ======================
  // FILTER
  // ======================

  const filteredDrivers = drivers.filter((d: any) => {
    const text = search.toLowerCase();

    return (
      d.name?.toLowerCase().includes(text) ||
      d.lastname?.toLowerCase().includes(text) ||
      d.document?.toLowerCase().includes(text)
    );
  });

  return (
    <div className="dashboard">
    
      {/* SIDEBAR */}

     <Sidebar />

      <div className="dashboard-content">

      {/* MAIN */}
      <main className="main-content">

        <div className="top-bar">
          <h1> Conductores</h1>

          <div className="top-actions">
            <input
              className="search-input"
              placeholder="Buscar conductor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <button className="btn-action" onClick={() => openModal()}>
              + Nuevo
            </button>
          </div>
        </div>

        {/* CARDS */}

            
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
): drivers.length === 0 ? (
    <div className="empty-container">
        <p className="empty-text">No se encontraron resultados 🔍</p>
    </div>
    
  ) : (
        <div className="cards-container">
  {filteredDrivers.map((d) => (
    <div
      key={d.id}
      className="card driver-card-modern"
      onClick={() => openModal(d)}
    >
      {/* TOP */}
      <div className="card-top">
        <span className="order-id">
          CONDUCTOR #{d.id}
        </span>

        <div className="status-pill active">
          Activo
        </div>
      </div>

      {/* PERFIL */}
      <div className="driver-profile">
        <img
          src={
            d.profile_image
              ? `${API_URL}/storage/${d.profile_image}`
              : ""
          }
          className="avatar"
        />

        <div className="driver-info">
          <h3>
            {d.name} {d.lastname}
          </h3>

          <p>📞 {d.phone || "Sin teléfono"}</p>

          <span className="driver-doc">
            DNI: {d.document || "No registrado"}
          </span>
        </div>
      </div>

      {/* STATS */}
      <div className="driver-stats">
        <div className="stat-box">
          <span className="stat-number">
            {d.trucks?.length || 0}
          </span>

          <span className="stat-label">
            Vehículos
          </span>
        </div>

        <div className="stat-box">
          <span className="stat-number">
            {d.email ? "✔" : "—"}
          </span>

          <span className="stat-label">
            Email
          </span>
        </div>
      </div>

      {/* FOOTER */}
      <div className="card-bottom">
        <span className="date">
          🚚 Disponible
        </span>

        <button
          className="chat-btn delete-btn"
          onClick={(e) => {
            e.stopPropagation();
            handleDelete(d.id);
          }}
        >
          🗑
        </button>
      </div>
    </div>
  ))}
</div>
        
         )}

        {/* MODAL */}
        {modalVisible && (
          <div className="modal-overlay" onClick={closeModal}>
            <div className="modal-container" onClick={(e) => e.stopPropagation()}>

              <h2>{selectedDriver.id ? "Editar" : "Nuevo"} Conductor</h2>

              <div className="modal-grid">

                <div className="form-section">
                  

                <div className="form-group">
                      <label>Nombre</label>
                  <input
                    placeholder="Ingrese el nombre"
                    value={selectedDriver.name || ""}
                    onChange={(e) => {
                      const value = e.target.value;

                      setSelectedDriver({ ...selectedDriver, name: value });
                      validateField("name", value);
                    }}
                    className={formErrors.name ? "input error-input" : "input"}
                  />

                  {formErrors.name && <span className="error">{formErrors.name}</span>}
                  </div>
                  
                  <div className="form-group">
                      <label>Apellido</label>
                  
                  <input
                    placeholder="Ingrese el apellido"
                    value={selectedDriver.lastname || ""}
                    onChange={(e) => {
                      const value = e.target.value;

                      setSelectedDriver({ ...selectedDriver, lastname: value });
                      validateField("lastname", value);
                    }}
                    className={formErrors.lastname ? "input error-input" : "input"}
                  />

                  {formErrors.lastname && <span className="error">{formErrors.lastname}</span>}
                    </div>

                  <div className="form-group">
                    <label>Teléfono</label>
                    <input
                      placeholder="Ingrese el teléfono"
                      value={selectedDriver.phone || ""}
                      onChange={(e) => {
                        const value = e.target.value;

                      setSelectedDriver({ ...selectedDriver, phone: value });
                      validateField("phone", value);
                    }}
                    className={formErrors.phone ? "input error-input" : "input"}
                  />

                  {formErrors.phone && <span className="error">{formErrors.phone}</span>}
                  </div>


                  <div className="form-group">
                    <label>Foto </label>
                    

                  <input type="file" accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        setSelectedDriver({...selectedDriver, profile_image: file});
                        setPreview(URL.createObjectURL(file));
                      }
                    }}
                  />
                  </div>

                  <button className="btn-action" onClick={handleSave}>
                    💾 Guardar
                  </button>
                </div>

                <div className="preview-section">
                  <img
                    src={
                      preview ||
                      (selectedDriver.profile_image
                        ? `${API_URL}/storage/${selectedDriver.profile_image}`
                        : "")
                    }
                    className="driver-img-large"
                  />
                </div>

              </div>

              {/* VEHÍCULOS */}
              {selectedDriver.id && (
                <>
                  <h3>🚚 Vehículos</h3>

                  <div className="truck-grid">
                    {selectedDriver.trucks?.map((t) => (
                      <div key={t.id} className="truck-card">
                        {t.profile_image && (
                          <img src={`${API_URL}/storage/${t.profile_image}`} />
                        )}

                        <div className="truck-info">
                          <strong>{t.tuition}</strong>
                          <span>{t.vehicle_type}</span>
                          <p>{t.brand} - {t.model}</p>
                        </div>

                        <button
                          className="btn-icon"
                          onClick={() => handleDeleteTruck(t.id)}
                        >
                          🗑
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* ADD TRUCK */}
                  <div className="form-section">
                
                    <div className="form-group">
                          <label>Patente</label>


                      <input
                        placeholder="Ingrese la patente"
                        value={truckForm.tuition}
                        onChange={(e) => {
                            const value = e.target.value;

                            setTruckForm({
                              ...truckForm,
                              tuition: value,
                            });

                            validateTruckField("tuition", value);
                          }}
                        className={truckFormErrors.tuition ? "input error-input" : "input"}
                      />

                      {truckFormErrors.tuition && <span className="error">{truckFormErrors.tuition}</span>}

                      </div>

                      <div className="form-group">
                          <label>Marca</label>
                      <input
                        placeholder="ingres la marca"
                        value={truckForm.brand}
                        onChange={(e) =>
                          setTruckForm({...truckForm, brand: e.target.value})
                        }
                        className={truckFormErrors.brand ? "input error-input" : "input"}
                      />

                      {truckFormErrors.brand && <span className="error">{truckFormErrors.brand}</span>}

                        </div>

                        <div className="form-group">
                          <label>Modelo</label>

                      <input
                        placeholder="Ingrese el modelo"
                        value={truckForm.model}
                        onChange={(e) =>
                          setTruckForm({...truckForm, model: e.target.value})
                        }
                        className={truckFormErrors.model ? "input error-input" : "input"}
                      />


                      {truckFormErrors.model && <span className="error">{truckFormErrors.model}</span>}

                      </div>        


                        <div className="form-group">
                          <label>Tipo de Vehículo</label>
                        <select
                          value={truckForm.vehicle_type}
                          onChange={(e) =>
                            setTruckForm({...truckForm, vehicle_type: e.target.value})
                          }
                        >
                          <option>Camioneta</option>
                          <option>Camion</option>
                          <option>Trailer</option>
                        </select>
                        </div>


                        {/* INPUT IMAGE FIX */}

                        <div className="form-group">
                          <label>Foto del Vehículo</label>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files[0];
                            if (file) {
                              setTruckForm((prev) => ({
                                ...prev,
                                profile_image: file,
                              }));
                              setTruckPreview(URL.createObjectURL(file));
                            }
                          }}
                        />
                        </div>

                    {truckPreview && (
                      <img src={truckPreview} className="truck-img-preview" />
                    )}

                    <button className="btn-action" onClick={handleAddTruck}>
                      ➕ Agregar Vehículo
                    </button>
                  </div>
                </>
              )}

              <button className="btn-close" onClick={closeModal}>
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

export default Drivers;