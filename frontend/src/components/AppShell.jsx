// updated by alpha: sidebar app shell for the signed-in area (dashboard + analytics)
import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useAuth } from "../context/AuthContext";
import Brand from "./Brand";
import Icon from "./Icon";

const NAV = [
    { to: "/dashboard", label: "Your links", icon: "link" },
    { to: "/", label: "New link", icon: "scissors" },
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

    // updated by alpha: close the mobile drawer whenever the route changes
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
        <nav className="space-y-1">
            {NAV.map((item) => (
                <Link
                    key={item.to}
                    to={item.to}
                    activeOptions={{ exact: true }}
                    className="group flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
                    activeProps={{
                        className:
                            "group flex items-center gap-2.5 rounded-lg bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-700 ring-1 ring-brand-100",
                    }}
                >
                    <Icon name={item.icon} className="h-4 w-4" />
                    {item.label}
                </Link>
            ))}
        </nav>
    );

    const userBlock = (
        <div className="rounded-xl border border-slate-200 bg-white p-3">
            <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-900 text-xs font-bold text-white">
                    {initials(user?.userName)}
                </span>
                <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{user?.userName}</p>
                    <p className="truncate text-xs text-slate-500">{user?.email}</p>
                </div>
            </div>
            <button
                type="button"
                onClick={handleLogout}
                className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
            >
                <Icon name="logout" className="h-3.5 w-3.5" />
                Log out
            </button>
        </div>
    );

    return (
        <div className="min-h-[calc(100vh-4rem)] bg-slate-50">
            <div className="mx-auto flex max-w-7xl gap-8 px-4 py-6">
                {/* updated by alpha: persistent desktop sidebar */}
                <aside className="sticky top-24 hidden h-fit w-60 shrink-0 lg:block">
                    <div className="space-y-4">
                        {navLinks}
                        {userBlock}
                        <p className="px-1 text-[11px] leading-relaxed text-slate-400">
                            Guest links expire automatically. Signed-in links are kept until you delete
                            them.
                        </p>
                    </div>
                </aside>

                <div className="min-w-0 flex-1">
                    {/* updated by alpha: mobile nav trigger replaces the sidebar below lg */}
                    <div className="mb-4 flex items-center justify-between lg:hidden">
                        <button
                            type="button"
                            onClick={() => setOpen(true)}
                            aria-expanded={open}
                            aria-controls="app-shell-drawer"
                            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm"
                        >
                            <Icon name="menu" className="h-4 w-4" />
                            Menu
                        </button>
                        <span className="truncate text-sm text-slate-500">{user?.userName}</span>
                    </div>

                    {children}
                </div>
            </div>

            {open && (
                <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Account menu">
                    <button
                        type="button"
                        aria-label="Close menu"
                        onClick={() => setOpen(false)}
                        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
                    />
                    <div
                        id="app-shell-drawer"
                        className="animate-fade-in absolute inset-y-0 left-0 w-72 max-w-[85%] space-y-4 border-r border-slate-200 bg-white p-4 shadow-float"
                    >
                        <div className="flex items-center justify-between">
                            <Brand size="sm" />
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                                aria-label="Close menu"
                            >
                                <Icon name="close" className="h-4 w-4" />
                            </button>
                        </div>
                        {navLinks}
                        {userBlock}
                    </div>
                </div>
            )}
        </div>
    );
}
