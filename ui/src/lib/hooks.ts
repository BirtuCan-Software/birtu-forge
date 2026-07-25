import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "./api";

export function useDebouncedValue<T>(value: T, delayMs = 350): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedValue(value), delayMs);
    return () => window.clearTimeout(timeout);
  }, [value, delayMs]);

  return debouncedValue;
}

// 1. Proposals Hook
export function useProposalsQuery(params: {
  page?: number;
  limit?: number;
  category?: string;
  status?: string;
  difficulty?: string;
  searchQuery?: string;
  ownerId?: string;
}) {
  const debouncedSearchQuery = useDebouncedValue(params.searchQuery || "");
  const queryParams = {
    ...params,
    searchQuery: debouncedSearchQuery,
  };

  return useQuery({
    queryKey: ["proposals", queryParams],
    queryFn: () => api.getProposals(queryParams),
    placeholderData: (previousData) => previousData, // smooth pagination transitions
    staleTime: 30_000,
  });
}

// 2. Deliverables Hook
export function useDeliverablesQuery(params: {
  page?: number;
  limit?: number;
  activeTab?: string;
}) {
  return useQuery({
    queryKey: ["deliverables", params],
    queryFn: () => api.getDeliverables(params),
    placeholderData: (previousData) => previousData,
    staleTime: 30_000,
  });
}

// 3. Presentations Hook
export function usePresentationsQuery(params: {
  page?: number;
  limit?: number;
  activeTab?: string;
  currentUserId?: string;
}) {
  return useQuery({
    queryKey: ["presentations", params],
    queryFn: () => api.getPresentations(params),
    placeholderData: (previousData) => previousData,
    staleTime: 30_000,
  });
}

// 4. Library Items Hook
export function useLibraryItemsQuery(params: {
  page?: number;
  limit?: number;
  category?: string;
  difficulty?: string;
  searchQuery?: string;
}) {
  const debouncedSearchQuery = useDebouncedValue(params.searchQuery || "");
  const queryParams = {
    ...params,
    searchQuery: debouncedSearchQuery,
  };

  return useQuery({
    queryKey: ["libraryItems", queryParams],
    queryFn: () => api.getLibraryItems(queryParams),
    placeholderData: (previousData) => previousData,
    staleTime: 30_000,
  });
}

// 5. Users Hook
export function useUsersQuery(params: {
  page?: number;
  limit?: number;
  roleFilter?: string;
  searchTerm?: string;
}) {
  const debouncedSearchTerm = useDebouncedValue(params.searchTerm || "");
  const queryParams = {
    ...params,
    searchTerm: debouncedSearchTerm,
  };

  return useQuery({
    queryKey: ["users", queryParams],
    queryFn: () => api.getUsers(queryParams),
    placeholderData: (previousData) => previousData,
    staleTime: 30_000,
  });
}

// 6. Audit Logs Hook
export function useAuditLogsQuery(params: {
  page?: number;
  limit?: number;
  searchQuery?: string;
}) {
  const debouncedSearchQuery = useDebouncedValue(params.searchQuery || "");
  const queryParams = {
    ...params,
    searchQuery: debouncedSearchQuery,
  };

  return useQuery({
    queryKey: ["auditLogs", queryParams],
    queryFn: () => api.getAuditLogs(queryParams),
    placeholderData: (previousData) => previousData,
    staleTime: 30_000,
  });
}

// 7. Global Search Hook
export function useGlobalSearchQuery(query: string) {
  const debouncedQuery = useDebouncedValue(query.trim(), 350);

  return useQuery({
    queryKey: ["globalSearch", debouncedQuery],
    queryFn: () => api.globalSearch(debouncedQuery),
    enabled: debouncedQuery.length > 0,
    staleTime: 30_000,
  });
}
