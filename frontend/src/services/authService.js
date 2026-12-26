import axios from "axios";
import { getToken } from "./tokenStorage";

const INVOICES_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api/invoices"
).replace(/\/+$/, "");

const API_ORIGIN = INVOICES_URL.endsWith("/api/invoices")
  ? INVOICES_URL.slice(0, -"/api/invoices".length)
  : INVOICES_URL.replace(/\/api\/.*$/, "");

export const AUTH_API_URL = `${API_ORIGIN}/api/auth`;

const authClient = axios.create({
  baseURL: AUTH_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

authClient.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const registerUser = async (payload) => {
  const response = await authClient.post("/register", payload);
  return response.data;
};

export const loginUser = async (payload) => {
  const response = await authClient.post("/login", payload);
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await authClient.get("/me");
  return response.data;
};

export const updateProfile = async (payload) => {
  const response = await authClient.put("/profile", payload);
  return response.data;
};

export const changePassword = async (payload) => {
  const response = await authClient.put("/password", payload);
  return response.data;
};
