import axios from "axios";
import { API_URL } from "../config";

// TOKEN AUTHORIZATION 
const getTokenAuth = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`
  },
});

export const getReports = async (filter: string) => {

  const response = await axios.get(
    `${API_URL}/api/reports?filter=${filter}`,
    getTokenAuth()
  );

  return response.data;
};