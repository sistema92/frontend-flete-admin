import axios from "axios";
import { API_URL } from "../../config";

const getToken = () => localStorage.getItem("token");

export const getUsers = async () => {
  return axios.get(`${API_URL}/api/users-dashboard`, {
    headers: {
      Authorization: `Bearer ${getToken()}`
    }
  });
};

export const createUser = async (formData) => {
  return axios.post(`${API_URL}/api/users-dashboard`, formData, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
      "Content-Type": "multipart/form-data"
    }
  });
};

export const updateUser = async (id, formData) => {
  return axios.post(
    `${API_URL}/api/users-dashboard/${id}?_method=PUT`,
    formData,
    {
      headers: {
        Authorization: `Bearer ${getToken()}`,
        "Content-Type": "multipart/form-data"
      }
    }
  );
};

export const deleteUser = async (id) => {
  return axios.delete(`${API_URL}/api/users-dashboard/${id}`, {
    headers: {
      Authorization: `Bearer ${getToken()}`
    }
  });
};