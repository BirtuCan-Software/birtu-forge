import { useQuery } from "@tanstack/react-query";
import { api } from "./api";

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
  return useQuery({
    queryKey: ["proposals", params],
    queryFn: () => api.getProposals(params),
    placeholderData: (previousData) => previousData, // smooth pagination transitions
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
  return useQuery({
    queryKey: ["libraryItems", params],
    queryFn: () => api.getLibraryItems(params),
    placeholderData: (previousData) => previousData,
  });
}

// 5. Users Hook
export function useUsersQuery(params: {
  page?: number;
  limit?: number;
  roleFilter?: string;
  searchTerm?: string;
}) {
  return useQuery({
    queryKey: ["users", params],
    queryFn: () => api.getUsers(params),
    placeholderData: (previousData) => previousData,
  });
}

// 6. Audit Logs Hook
export function useAuditLogsQuery(params: {
  page?: number;
  limit?: number;
  searchQuery?: string;
}) {
  return useQuery({
    queryKey: ["auditLogs", params],
    queryFn: () => api.getAuditLogs(params),
    placeholderData: (previousData) => previousData,
  });
}

// 7. Global Search Hook
export function useGlobalSearchQuery(query: string) {
  return useQuery({
    queryKey: ["globalSearch", query],
    queryFn: () => api.globalSearch(query),
    enabled: query.trim().length > 0,
  });
}
