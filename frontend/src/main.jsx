// updated by alpha: mount the toast provider and restyle the boot screen
import { useEffect } from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { AuthProvider, useAuth } from "./context/AuthContext";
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

    // updated by alpha: branded loading state instead of a bare text line
    if (auth.loading) {
        return (
            <div className="grid min-h-screen place-items-center bg-slate-50">
                <div className="flex flex-col items-center gap-3">
                    <span
                        aria-hidden="true"
                        className="h-9 w-9 animate-spin rounded-full border-2 border-slate-200 border-t-brand-600"
                    />
                    <p className="text-sm font-medium text-slate-500">Loading your workspace...</p>
                </div>
            </div>
        );
    }

    return <RouterProvider router={router} context={{ auth }} />;
}

ReactDOM.createRoot(document.getElementById("root")).render(
    <QueryClientProvider client={queryClient}>
        <ToastProvider>
            <AuthProvider>
                <App />
            </AuthProvider>
        </ToastProvider>
    </QueryClientProvider>
);
