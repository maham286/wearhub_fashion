import axios from "axios";

export const API_BASE_URL = "http://localhost/wearhub_fashion/server-php/api";
export const SERVER_BASE_URL = "http://localhost/wearhub_fashion/server-php";

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("wearhub_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("wearhub_token");
      localStorage.removeItem("wearhub_user");
    }
    return Promise.reject(error);
  }
);

export default api;