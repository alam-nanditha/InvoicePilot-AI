import axios from "axios";
import { getToken } from "./tokenStorage";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/invoices";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const getInvoices = async () => {
  const response = await apiClient.get("");
  return response.data;
};

export const createInvoice = async (invoiceData) => {
  const response = await apiClient.post("", invoiceData);
  return response.data;
};

export const updateInvoice = async (id, invoiceData) => {
  const response = await apiClient.put(`/${id}`, invoiceData);
  return response.data;
};

export const deleteInvoice = async (id) => {
  const response = await apiClient.delete(`/${id}`);
  return response.data;
};

export const getInvoiceInsights = async () => {
  const response = await apiClient.get("/insights");
  return response.data;
};
