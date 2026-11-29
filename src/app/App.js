import { RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, lazy } from "react";

import { ThemeProvider } from "../shared/theme/ThemeProvider";
import router from "./router/router";

import { AuthProvider } from "../features/auth/context/AuthContext";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Toaster } from "react-hot-toast";

// Import SocketProvider directly - DISABLED FOR PERFORMANCE
// import { SocketProvider } from "../features/chat/context/SocketProvider";
import { ErrorBoundary } from "../shared/components/ErrorBoundary";
import { initializeErrorHandling } from "../shared/utils/errorHandler";
import WhatsAppButton from "../shared/components/ui/WhatsAppButton";
const PerformanceMonitor = lazy(() => import("../shared/performance/PerformanceMonitor"));
const PerformanceOptimizer = lazy(() => import("../shared/performance/PerformanceOptimizer"));

// Enhanced QueryClient configuration for v5
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (renamed from cacheTime in v5)
      retry: (failureCount, error) => {
        // Don't retry on 4xx errors
        if (error?.response?.status >= 400 && error?.response?.status < 500) {
          return false;
        }
        return failureCount < 3;
      },
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      refetchOnMount: true,
    },
    mutations: {
      retry: 1,
    },
  },
});

function App() {
  // Initialize error handling
  useEffect(() => {
    initializeErrorHandling();
  }, []);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ThemeProvider>
            <Toaster position="top-right" />
            {/* SocketProvider DISABLED FOR PERFORMANCE */}
            {/* <SocketProvider> */}
            <div className="bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-200 App max-w-[1440px] mx-auto bg-[var(--background-default)] text-[var(--text-primary)] transition-colors duration-200">
              <RouterProvider router={router} />
              <ToastContainer
                position="top-right"
                autoClose={5000}
                hideProgressBar={false}
                newestOnTop
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme={localStorage.getItem("theme") === "dark" ? "dark" : "light"}
              />
              <PerformanceMonitor />
              <PerformanceOptimizer />
              <WhatsAppButton />
            </div>
            {/* </SocketProvider> */}
          </ThemeProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
