import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useAuth } from "../context/AuthContext";
import Brand from "./Brand";
import Icon from "./Icon";

const NAV = [
    { to: "/dashboard", label: "Your links", code: "DB", icon: "link" },
    { to: "/", label: "New link", code: "TX", icon: "scissors" },
];

function initials(name = "") {
    const clean = name.trim();
    if (!clean) return "?";
    return clean.slice(0, 1).toUpperCase();
}

export default function AppShell({ children }) {
    const { user, logout } = useAuth();
    const pathname = useRouterState({ select: (s) => s.location.pathname });
    const [open, setOpen] = useState(false);

    useEffect(() => {
        setOpen(false);
    }, [pathname]);

    useEffect(() => {
        if (!open) return;
        const onKey = (e) => e.key === "Escape" && setOpen(false);
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open]);

    const handleLogout = async () => {
        await logout();
    };

    const navLinks = (
        <nav className="space-y-1.5">
            <p className="px-2 pb-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
                Navigation
            </p>
            {NAV.map((item) => (
                <Link
                    key={item.to}
                    to={item.to}
                    activeOptions={{ exact: true }}
                    className="group flex items-center justify-between rounded-lg border border-transparent px-3 py-2.5 text-sm font-medium text-muted transition hover:border-line hover:bg-elevated hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/40"
                    activeProps={{
                        className:
                            "group flex items-center justify-between rounded-lg border border-signal-line bg-signal-dim px-3 py-2.5 text-sm font-semibold text-signal",
                    }}
                >
                    <span className="flex items-center gap-2.5">
                        <Icon name={item.icon} className="h-4 w-4 shrink-0" />
                        {item.label}
                    </span>
                    <span className="rounded border border-line bg-canvas/70 px-1.5 py-0.5 font-mono text-[10px] text-muted">
                        {item.code}
                    </span>
                </Link>
            ))}
        </nav>
    );

    const userBlock = (
        <div className="rounded-xl border border-line bg-panel p-3.5 shadow-card">
            <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-signal-line bg-signal-dim font-mono text-sm font-bold text-signal">
                    {initials(user?.userName)}
                </span>
                <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{user?.userName}</p>
                    <p className="truncate font-mono text-[11px] text-muted">{user?.email}</p>
                </div>
            </div>
            <button
                type="button"
                onClick={handleLogout}
                className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-line bg-elevated px-3 py-2 font-mono text-xs font-medium uppercase tracking-wider text-ink transition hover:border-danger-line hover:bg-danger-dim hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/40"
            >
                <Icon name="logout" className="h-3.5 w-3.5" />
                Log out
            </button>
        </div>
    );

    return (
        <div className="min-h-[calc(100vh-4rem)] bg-canvas">
            <div className="mx-auto flex max-w-6xl gap-6 px-4 py-6 sm:px-6 sm:py-8">
                <aside className="sticky top-24 hidden h-fit w-60 shrink-0 lg:block">
                    <div className="space-y-4">
                        <div className="rounded-xl border border-line bg-panel p-3 shadow-card">
                            {navLinks}
                        </div>
                        {userBlock}
                        <div className="rounded-xl border border-line bg-panel/60 px-3.5 py-3">
                            <div className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-signal">
                                <span className="led-dot h-1.5 w-1.5 rounded-full bg-signal" />
                                Retention policy
                            </div>
                            <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
                                Guest links expire automatically. Signed-in links stay active until you
                                delete them.
                            </p>
                        </div>
                    </div>
                </aside>

                <div className="min-w-0 flex-1">
                    <div className="mb-5 flex items-center justify-between lg:hidden">
                        <button
                            type="button"
                            onClick={() => setOpen(true)}
                            aria-expanded={open}
                            aria-controls="app-shell-drawer"
                            className="inline-flex items-center gap-2 rounded-lg border border-line bg-panel px-3 py-2 font-mono text-xs font-medium uppercase tracking-wider text-ink transition hover:border-signal"
                        >
                            <Icon name="menu" className="h-4 w-4" />
                            Menu
                        </button>
                        <span className="truncate font-mono text-xs text-muted">{user?.userName}</span>
                    </div>

                    {children}
                </div>
            </div>

            {open && (
                <div
                    className="fixed inset-0 z-40 lg:hidden"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Account menu"
                >
                    <button
                        type="button"
                        aria-label="Close menu"
                        onClick={() => setOpen(false)}
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                    />
                    <div
                        id="app-shell-drawer"
                        className="animate-fade-in absolute inset-y-0 left-0 w-72 max-w-[85%] space-y-4 border-r border-line bg-canvas p-4 shadow-float"
                    >
                        <div className="flex items-center justify-between border-b border-line pb-3">
                            <Brand size="sm" />
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                className="rounded-lg border border-line bg-panel p-1.5 text-muted hover:border-signal hover:text-ink"
                                aria-label="Close menu"
                            >
                                <Icon name="close" className="h-4 w-4" />
                            </button>
                        </div>
                        <div className="rounded-xl border border-line bg-panel p-3">{navLinks}</div>
                        {userBlock}
                    </div>
                </div>
            )}
        </div>
    );
}
