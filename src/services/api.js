import axios from "axios";

export const TOKEN_KEY = "pm_token";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api",
  timeout: 15000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      !String(error.config?.url || "").includes("/login")
    ) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event("auth:unauthorized"));
    }

    return Promise.reject(error);
  },
);

export function getApiError(error, fallback = "Une erreur est survenue.") {
  const validationErrors = error.response?.data?.errors;

  if (validationErrors && typeof validationErrors === "object") {
    return Object.values(validationErrors).flat().join(" ");
  }

  return error.response?.data?.message || fallback;
}

export function getCollection(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;

  for (const key of ["users", "projects", "tasks", "branches"]) {
    if (Array.isArray(payload?.[key])) return payload[key];
  }

  return [];
}
