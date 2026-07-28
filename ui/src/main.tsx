import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { sileo } from "sileo";
import App from "./App";
import { AppStoreProvider } from "./stores/useAppStore";
import { ToastContainer } from "./components/Toast";
import { ErrorBoundary } from "./components/ErrorBoundary";
import "sileo/styles.css";
import "./index.css";

const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error) => {
      const status = isAxiosError(error) ? error.response?.status : undefined;
      if (status === 401) return;
      const message =
        (isAxiosError(error) && error.response?.data?.message) ||
        (error instanceof Error ? error.message : "Please try again.");
      sileo.error({ title: "Could not load data", description: message });
    },
  }),
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        const status = isAxiosError(error) ? error.response?.status : undefined;
        return failureCount < 1 && (!status || status >= 500);
      },
      staleTime: 30_000,
    },
  },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AppStoreProvider>
        <ToastContainer />
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
      </AppStoreProvider>
    </QueryClientProvider>
  </StrictMode>
);
