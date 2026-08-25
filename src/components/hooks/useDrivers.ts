import { useEffect, useState } from "react";

import {
  getDriversRequest,
  saveDriverRequest,
  deleteDriverRequest,
  addTruckRequest,
  deleteTruckRequest,
} from "../services/driversService";

export function useDrivers() {

  const [drivers, setDrivers] = useState([]);

  const [loading, setLoading] = useState(true);

  // =========================
  // GET
  // =========================

  const fetchDrivers = async () => {

    try {

      const data = await getDriversRequest();

      setDrivers(data);

    } catch (error) {

      console.error(error);

    } finally {

      setTimeout(() => {
        setLoading(false);
      }, 500);
    }
  };

  // =========================
  // SAVE DRIVER
  // =========================

  const saveDriver = async (driver: any) => {

    return await saveDriverRequest(driver);
  };

  // =========================
  // DELETE DRIVER
  // =========================

  const deleteDriver = async (id: number) => {

    return await deleteDriverRequest(id);
  };

  // =========================
  // ADD TRUCK
  // =========================

  const addTruck = async (truck: any) => {

    return await addTruckRequest(
      truck,
      truck.driver_id
    );
  };

  // =========================
  // DELETE TRUCK
  // =========================

  const deleteTruck = async (id: number) => {

    return await deleteTruckRequest(id);
  };

  useEffect(() => {
    fetchDrivers();
  }, []);

  return {

    drivers,
    loading,

    fetchDrivers,

    saveDriver,
    deleteDriver,

    addTruck,
    deleteTruck,

    setDrivers,
  };
}