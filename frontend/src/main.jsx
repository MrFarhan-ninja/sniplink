import { useEffect } from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { AuthProvider, useAuth } from "./context/AuthContext";
import "./index.css";

const queryClient = new QueryClient({
    defaultOptions: {
        // axios.js already handles 401 refreshes, so a failed query is a real failure
        queries: { staleTime: 30_000, retry: false },
    },
});

const router = createRouter({ routeTree, context: { auth: undefined } });

function App() {
    const auth = useAuth();

    useEffect(() => {
        if (auth.loading) return;
        router.invalidate(); // re-run the route guards whenever login or logout happens
        if (!auth.user) queryClient.clear(); // never show the previous user's data
    }, [auth.user, auth.loading]);

    // Wait for the first "who am I?" check, so guards never run with an unknown user
    if (auth.loading) {
        return <div className="min-h-screen grid place-items-center text-slate-500">Loading...</div>;
    }

    return <RouterProvider router={router} context={{ auth }} />;
}

ReactDOM.createRoot(document.getElementById("root")).render(
    
        <QueryClientProvider client={queryClient}>
            <AuthProvider>
                <App />
            </AuthProvider>
        </QueryClientProvider>
    
);