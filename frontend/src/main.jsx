import { useEffect } from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { AuthProvider, useAuth } from "./context/AuthContext";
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