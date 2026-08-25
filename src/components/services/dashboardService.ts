import axios from "axios";
import { API_URL } from "../config";

const getAuth = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
});


export const getUserProfile = async () => {
  const res = await axios.get(`${API_URL}/api/profile`, getAuth());
  return res.data;
}


export const getMovings = async () => {
  const res = await axios.get(
    `${API_URL}/api/movings/dashboard`,
    getAuth()
  );

  return res.data;
};

export const getMessages = async (movingId) => {
  const res = await axios.get(
    `${API_URL}/api/movings/${movingId}/messages`,
    getAuth()
  );

  return res.data;
};

export const sendMessageService = async (data) => {
  const res = await axios.post(
    `${API_URL}/api/messages`,
    data,
    getAuth()
  );

  return res.data;
};

export const updateStatusService = async (id, status) => {
  const res = await axios.put(
    `${API_URL}/api/movings/${id}/status`,
    { status },
    getAuth()
  );

  return res.data;
};

export const deleteMovingService = async (id) => {
  const res = await axios.delete(
    `${API_URL}/api/movings/${id}`,
    getAuth()
  );

  return res.data;
};

export const updateMovingService = async (id, data) => {
  const res = await axios.put(
    `${API_URL}/api/movings/${id}/cost`,
    {
      total_cost: data.total_cost,
      driver_id: data.driver_id,
    },
    {
      ...getAuth(),
      headers: {
        ...getAuth().headers,
        "Content-Type": "application/json",
      },
    }
  );

  return res.data;
};

export const createMovingService = async (data) => {
  const res = await axios.post(
    `${API_URL}/api/register-moving`,
    data,
    getAuth()
  );

  return res.data;
};