import { createRootRouteWithContext, Link, Outlet } from "@tanstack/react-router";
import Navbar from "../components/Navbar";

export const Route = createRootRouteWithContext()({
    component: RootLayout,
    notFoundComponent: NotFound,
});

function RootLayout() {
    return (
        <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col">
            <Navbar />
            <main className="flex-1">
                <Outlet />
            </main>
        </div>
    );
}

function NotFound() {
    return (
        <div className="max-w-md mx-auto mt-24 text-center space-y-3">
            <h1 className="text-4xl font-bold">404</h1>
            <p className="text-slate-500">This page doesn't exist.</p>
            <Link to="/" className="inline-block text-blue-600 underline">
                Go home
            </Link>
        </div>
    );
}
