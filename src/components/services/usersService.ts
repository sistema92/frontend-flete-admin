import axios from "axios";
import { API_URL } from "../config";

// TOKEN AUTHORIZATION WITH MULTIPART/FORM-DATA
const getTokenAuth = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
    "Content-Type": "multipart/form-data",
  },
});

// GET USERS
export const getUsers = async () => {
  const res = await axios.get(`${API_URL}/api/users-dashboard`, getTokenAuth());
  return res.data;
};

// BUILD FORM DATA
const buildUserFormData = (user) => {

  const formData = new FormData();

  formData.append("name", user.name || "");
  formData.append("email", user.email || "");
  formData.append("role", user.role || "");

  if (!user.id && user.password) {
    formData.append("password", user.password);
  }

  formData.append("first_name", user.first_name || "");
  formData.append("last_name", user.last_name || "");
  formData.append("document", user.document || "");
  formData.append("phone", user.phone || "");
  formData.append("address", user.address || "");

  if (user.profile_image instanceof File) {
    formData.append("profile_image", user.profile_image);
  }

  return formData;
};

// SAVE USER
export const saveUser = async (user) => {

  const formData = buildUserFormData(user);

   // UPDATE
  if (user.id) {

    formData.append("_method", "PUT");

    return axios.post(
      `${API_URL}/api/users-dashboard/${user.id}`,
      formData,
      getTokenAuth()
    );
  }

  // CREATE
  return axios.post(
    `${API_URL}/api/users-dashboard`,
    formData,
    getTokenAuth()
  );
  
};

// DELETE USER
export const deleteUser = async (id) => {
  return axios.delete(`${API_URL}/api/users-dashboard/${id}`, getTokenAuth());
};
