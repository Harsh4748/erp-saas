import axios from "axios";

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000/api"
});

// 🔥 Automatically attach token
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// 🔥 Auto logout if token invalid / redirect suspended tenants to billing
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    } else if (
      error.response?.status === 403 &&
      /suspended/i.test(error.response?.data?.message || "") &&
      !["/billing", "/plans"].includes(window.location.pathname)
    ) {
      window.location.href = "/billing";
    }
    return Promise.reject(error);
  }
);

export default API;