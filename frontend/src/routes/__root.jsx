import { createRootRouteWithContext, Link, Outlet } from "@tanstack/react-router";
import Navbar from "../components/Navbar";
import Icon from "../components/Icon";

export const Route = createRootRouteWithContext()({
    component: RootLayout,
    notFoundComponent: NotFound,
});

function RootLayout() {
    return (
        <div className="flex min-h-screen flex-col bg-canvas text-ink">
            <Navbar />
            <main className="flex-1">
                <Outlet />
            </main>
            <footer className="border-t border-line bg-panel">
                <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 font-mono text-xs text-muted sm:flex-row sm:px-6">
                    <span>
                        Snip<span className="font-semibold text-brand">Link</span> // SL-01
                    </span>
                    <span className="uppercase tracking-wider">
                        Link Control Terminal · Analytics kept 90 days
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-signal">
                        <span className="led-dot h-1.5 w-1.5 rounded-full bg-signal" />
                        SYSTEM NOMINAL
                    </span>
                </div>
            </footer>
        </div>
    );
}

function NotFound() {
    return (
        <div className="relative flex min-h-[calc(100vh-8rem)] items-center justify-center overflow-hidden px-4">
            <div aria-hidden="true" className="bg-terminal-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]" />
            <div className="relative max-w-md animate-fade-up rounded-xl border border-line bg-panel p-8 text-center shadow-card">
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-amberled">
                    Route 404 · Signal Lost
                </p>
                <h1 className="mt-3 text-4xl font-bold tracking-tight text-ink">Page not found</h1>
                <p className="mt-2.5 text-sm text-muted">
                    The route you followed may have expired, been deleted, or moved to another track.
                </p>
                <Link
                    to="/"
                    className="mt-6 inline-flex items-center gap-2 rounded-lg bg-signal px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-signal-ink transition hover:bg-signal-hover"
                >
                    <Icon name="arrow-left" className="h-4 w-4" />
                    Back to terminal
                </Link>
            </div>
        </div>
    );
}
