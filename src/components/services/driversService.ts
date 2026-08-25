import axios from "axios";
import { API_URL } from "../config";

// TOKEN AUTHORIZATION 
const getTokenAuthMultipart = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
    "Content-Type": "multipart/form-data"
  },
});

export const getDriversRequest = async () => {

  const response = await axios.get(
    `${API_URL}/api/drivers-dashboard`,
    getTokenAuthMultipart()
  );

  return response.data;
};

export const saveDriverRequest = async (
  driver: any
) => {

  const formData = new FormData();

  Object.keys(driver).forEach((key) => {

    if (driver[key] !== null) {
      formData.append(key, driver[key]);
    }
  });

  if (driver.id) {

    return axios.post(
      `${API_URL}/api/drivers-dashboard/${driver.id}?_method=PUT`,
      formData,
      getTokenAuthMultipart()
    );
  }

  return axios.post(
    `${API_URL}/api/drivers-dashboard`,
    formData,
    getTokenAuthMultipart()
  );
};

export const deleteDriverRequest = async (
  id: number
) => {

  return axios.delete(
    `${API_URL}/api/drivers-dashboard/${id}`,
    getTokenAuthMultipart()
  );
};

export const addTruckRequest = async (
  truckForm: any,
  driverId: number
) => {

  const formData = new FormData();

  Object.keys(truckForm).forEach((key) => {

    if (truckForm[key] !== null) {
      formData.append(key, truckForm[key]);
    }
  });

  formData.append(
    "driver_id",
    driverId.toString()
  );

  return axios.post(
    `${API_URL}/api/trucks`,
    formData,
    getTokenAuthMultipart()
  );

};


export const deleteTruckRequest = async (
  id: number
) => {

  return axios.delete(
    `${API_URL}/api/trucks/${id}`,
    getTokenAuthMultipart()
  );
};