import axios from "axios";
import { API_URL } from "../config";

export const loginRequest = async (data) => {
  const res = await axios.post(`${API_URL}/api/login`, data);
  return res.data;
};