import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";
export const APP_BASE_URL = API_URL.replace(/\/api\/?$/, "");

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  withCredentials: true,
});

// Attach the saved access token to signed-in requests.
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("birtucan_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Global 401 Session Handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("birtucan_token");
      localStorage.removeItem("birtucan_user");
      if (window.location.hash !== "#/login" && !window.location.hash.startsWith("#/login")) {
        window.location.hash = "#/login";
      }
    }
    return Promise.reject(error);
  }
);

export interface ApiResponse<T> {
  data: T;
  status: number;
  message?: string;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Backward compat exports for services still using mock patterns
export const SIMULATED_LATENCY_MS = 250;
export const delay = (ms: number = SIMULATED_LATENCY_MS): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};
export function createApiResponse<T>(data: T, message?: string): ApiResponse<T> {
  return {
    data,
    status: 200,
    message,
    timestamp: new Date().toISOString(),
  };
}
