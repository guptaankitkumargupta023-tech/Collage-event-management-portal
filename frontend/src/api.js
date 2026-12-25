import axios from "axios";
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api"
});

export const deleteEvent = async (id) => {
  const response = await api.delete(`/events/${id}`);
  return response.data;
};
export default api;
