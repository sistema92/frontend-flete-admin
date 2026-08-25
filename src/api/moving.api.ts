import axios from "axios";
import { API_URL } from "../../config";

export const getMovings = (token: string) =>
  axios.get(`${API_URL}/api/movings/dashboard`, {
    headers: { Authorization: `Bearer ${token}` },
  });

export const createMoving = (data, token) =>
  axios.post(`${API_URL}/api/register-moving`, data, {
    headers: { Authorization: `Bearer ${token}` },
  });