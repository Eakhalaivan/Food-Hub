import axios from "axios";

export const API_BASE_URL = "http://localhost:4000/api";

const API = axios.create({
  baseURL: API_BASE_URL,
});

API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

API.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const msg = error.response?.data?.message || error.message || "Request failed";
    console.error("API Error:", msg);
    return Promise.reject(error.response?.data || error);
  }
);

export default API;
