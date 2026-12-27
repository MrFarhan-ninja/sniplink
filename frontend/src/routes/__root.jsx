// updated by alpha: root layout with the new navbar plus a redesigned 404
import { createRootRouteWithContext, Link, Outlet } from "@tanstack/react-router";
import Navbar from "../components/Navbar";
import Icon from "../components/Icon";

export const Route = createRootRouteWithContext()({
    component: RootLayout,
    notFoundComponent: NotFound,
});

function RootLayout() {
    return (
        <div className="flex min-h-screen flex-col bg-slate-50 text-slate-800">
            <Navbar />
            <main className="flex-1">
                <Outlet />
            </main>
            {/* updated by alpha: compact footer to close the page visually */}
            <footer className="border-t border-slate-200/80 bg-white">
                <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row">
                    <p>
                        Snip<span className="font-semibold text-brand-600">Link</span> · short links, clean
                        and trackable
                    </p>
                    <p>Guest links expire · analytics kept for 90 days</p>
                </div>
            </footer>
        </div>
    );
}

function NotFound() {
    return (
        <div className="mx-auto mt-20 max-w-md animate-fade-up px-4 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-600">Error 404</p>
            <h1 className="mt-2 text-5xl font-extrabold tracking-tight text-slate-900">Page not found</h1>
            <p className="mt-3 text-sm text-slate-500">
                The link you followed may be broken, or the page may have moved.
            </p>
            <Link
                to="/"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700"
            >
                <Icon name="arrow-left" className="h-4 w-4" />
                Back to SnipLink
            </Link>
        </div>
    );
}
