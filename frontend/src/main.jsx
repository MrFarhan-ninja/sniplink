import { useEffect } from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { ToastProvider } from "./components/Toast";
import "./index.css";

const queryClient = new QueryClient({
    defaultOptions: {
        queries: { staleTime: 30_000, retry: false },
    },
});

const router = createRouter({ routeTree, context: { auth: undefined } });

function App() {
    const auth = useAuth();

    useEffect(() => {
        if (auth.loading) return;
        router.invalidate();
        if (!auth.user) queryClient.clear();
    }, [auth.user, auth.loading]);

    if (auth.loading) {
        return (
            <div className="grid min-h-screen place-items-center bg-canvas px-4">
                <div className="flex flex-col items-center gap-4 rounded-xl border border-line bg-panel px-8 py-7 shadow-card">
                    <img src="/logo-icon.svg" alt="" className="h-8 w-auto" />
                    <div className="h-1 w-40 overflow-hidden rounded-full bg-line">
                        <div className="animate-train h-full w-1/4 rounded-full bg-signal" />
                    </div>
                    <p className="font-mono text-xs uppercase tracking-wider text-muted">
                        Initializing terminal...
                    </p>
                </div>
            </div>
        );
    }

    return <RouterProvider router={router} context={{ auth }} />;
}

ReactDOM.createRoot(document.getElementById("root")).render(
    <ThemeProvider>
        <QueryClientProvider client={queryClient}>
            <ToastProvider>
                <AuthProvider>
                    <App />
                </AuthProvider>
            </ToastProvider>
        </QueryClientProvider>
    </ThemeProvider>
);
