
import axios from "axios";


const  isAPP_V1 = import.meta.env.VITE_APP_VERSION === "v1"


const api = axios.create({
baseURL: isAPP_V1 ? import.meta.env.VITE_V1_API_BASE_URL : import.meta.env.VITE_V1_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error: unknown) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error: unknown) => {
    return Promise.reject(error);
  }
);

export default api;
