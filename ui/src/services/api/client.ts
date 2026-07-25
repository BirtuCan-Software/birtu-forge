/**
 * Simulated Async API Client Infrastructure.
 * Ready for real backend integration by swapping mock DB adapter calls with fetch/axios calls.
 */

export const SIMULATED_LATENCY_MS = 250;

/**
 * Utility to simulate backend network roundtrip delay.
 */
export const delay = (ms: number = SIMULATED_LATENCY_MS): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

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

export function createApiResponse<T>(data: T, message?: string): ApiResponse<T> {
  return {
    data,
    status: 200,
    message,
    timestamp: new Date().toISOString(),
  };
}
