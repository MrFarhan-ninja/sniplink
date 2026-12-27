// updated by alpha: sticky translucent navbar with a mobile menu and brand mark
import { useEffect, useState } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useAuth } from "../context/AuthContext";
import Brand from "./Brand";
import Icon from "./Icon";

const linkBase =
    "rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100";
const linkIdle = "text-slate-600 hover:bg-slate-100 hover:text-slate-900";
const linkActive = "bg-brand-50 text-brand-700 ring-1 ring-brand-100";

export default function Navbar() {
    const { user, loading, logout } = useAuth();
    const navigate = useNavigate();
    const pathname = useRouterState({ select: (s) => s.location.pathname });
    const [open, setOpen] = useState(false);

    // updated by alpha: collapse the mobile menu after navigation
    useEffect(() => {
        setOpen(false);
    }, [pathname]);

    const handleLogout = async () => {
        await logout();
        navigate({ to: "/" });
    };

    return (
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur">
            <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
                <Brand />

                <div className="hidden items-center gap-1 sm:flex">
                    {loading ? (
                        <span className="h-8 w-24 animate-pulse rounded-lg bg-slate-100" />
                    ) : user ? (
                        <>
                            <Link
                                to="/dashboard"
                                className={linkBase + " " + linkIdle}
                                activeProps={{ className: `${linkBase} ${linkActive}` }}
                            >
                                Dashboard
                            </Link>
                            <span className="mx-1 hidden h-6 w-px bg-slate-200 md:block" />
                            <span className="hidden items-center gap-1.5 rounded-lg px-2 py-1 text-sm text-slate-500 md:inline-flex">
                                <Icon name="user" className="h-3.5 w-3.5" />
                                {user.userName}
                            </span>
                            <button
                                onClick={handleLogout}
                                className="ml-1 rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-slate-700 active:scale-[0.98]"
                            >
                                Log out
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                to="/login"
                                className={linkBase + " " + linkIdle}
                                activeProps={{ className: `${linkBase} ${linkActive}` }}
                            >
                                Log in
                            </Link>
                            <Link
                                to="/register"
                                className="ml-1 rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 active:scale-[0.98]"
                            >
                                Sign up
                            </Link>
                        </>
                    )}
                </div>

                {/* updated by alpha: mobile trigger keeps the header usable under 640px */}
                <button
                    type="button"
                    onClick={() => setOpen((v) => !v)}
                    aria-expanded={open}
                    aria-controls="navbar-mobile"
                    aria-label={open ? "Close menu" : "Open menu"}
                    className="rounded-lg border border-slate-300 p-2 text-slate-600 sm:hidden"
                >
                    <Icon name={open ? "close" : "menu"} className="h-4 w-4" />
                </button>
            </nav>

            {open && (
                <div id="navbar-mobile" className="animate-fade-in border-t border-slate-200 bg-white px-4 py-3 sm:hidden">
                    <div className="flex flex-col gap-1">
                        {user ? (
                            <>
                                <Link to="/dashboard" className={linkBase + " " + linkIdle}>
                                    Dashboard
                                </Link>
                                <Link to="/" className={linkBase + " " + linkIdle}>
                                    New link
                                </Link>
                                <p className="px-3 pt-2 text-xs text-slate-500">Signed in as {user.userName}</p>
                                <button
                                    onClick={handleLogout}
                                    className="mt-2 rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white"
                                >
                                    Log out
                                </button>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className={linkBase + " " + linkIdle}>
                                    Log in
                                </Link>
                                <Link
                                    to="/register"
                                    className="mt-1 rounded-lg bg-brand-600 px-3 py-2 text-center text-sm font-semibold text-white"
                                >
                                    Sign up
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
}
