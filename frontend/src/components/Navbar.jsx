import { useEffect, useState } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useAuth } from "../context/AuthContext";
import Brand from "./Brand";
import Icon from "./Icon";
import ThemeToggle from "./ThemeToggle";

const linkBase =
    "inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 font-mono text-xs font-medium uppercase tracking-wider transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/40";
const linkIdle = "border-transparent text-muted hover:border-line hover:bg-elevated hover:text-ink";
const linkActive = "border-signal-line bg-signal-dim text-signal";

export default function Navbar() {
    const { user, loading, logout } = useAuth();
    const navigate = useNavigate();
    const pathname = useRouterState({ select: (s) => s.location.pathname });
    const [open, setOpen] = useState(false);

    useEffect(() => {
        setOpen(false);
    }, [pathname]);

    const handleLogout = async () => {
        await logout();
        navigate({ to: "/" });
    };

    return (
        <header className="sticky top-0 z-30 border-b border-line bg-panel/95 backdrop-blur">
            <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
                <Brand showBadge showSubtitle />

                <div className="hidden items-center gap-2 sm:flex">
                    <ThemeToggle />

                    {loading ? (
                        <span className="skeleton h-9 w-28 rounded-lg" />
                    ) : user ? (
                        <>
                            <Link
                                to="/dashboard"
                                className={`${linkBase} ${linkIdle}`}
                                activeProps={{ className: `${linkBase} ${linkActive}` }}
                            >
                                <Icon name="chart" className="h-3.5 w-3.5" />
                                Dashboard
                            </Link>
                            <span className="mx-0.5 hidden h-5 w-px bg-line md:block" />
                            <span className="hidden items-center gap-1.5 rounded-full border border-signal-line bg-signal-dim px-3 py-1 font-mono text-[11px] font-medium text-signal md:inline-flex">
                                <span className="led-dot h-1.5 w-1.5 rounded-full bg-signal" />
                                {user.userName}
                            </span>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-elevated px-3 font-mono text-xs font-medium uppercase tracking-wider text-ink transition hover:border-danger-line hover:bg-danger-dim hover:text-danger"
                            >
                                <Icon name="logout" className="h-3.5 w-3.5" />
                                Log out
                            </button>
                        </>
                    ) : (
                        <>
                            <span className="hidden items-center gap-2 rounded-full border border-signal-line bg-signal-dim px-3 py-1 font-mono text-[11px] font-medium text-signal lg:inline-flex">
                                <span className="led-dot h-1.5 w-1.5 rounded-full bg-signal" />
                                EDGE ONLINE
                            </span>
                            <Link
                                to="/login"
                                className={`${linkBase} ${linkIdle}`}
                                activeProps={{ className: `${linkBase} ${linkActive}` }}
                            >
                                Log in
                            </Link>
                            <Link
                                to="/register"
                                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-signal px-3.5 font-mono text-xs font-semibold uppercase tracking-wider text-signal-ink transition hover:bg-signal-hover active:scale-[0.98]"
                            >
                                Sign up
                                <Icon name="arrow-right" className="h-3.5 w-3.5" />
                            </Link>
                        </>
                    )}
                </div>

                <div className="flex items-center gap-2 sm:hidden">
                    <ThemeToggle compact />
                    <button
                        type="button"
                        onClick={() => setOpen((v) => !v)}
                        aria-expanded={open}
                        aria-controls="navbar-mobile"
                        aria-label={open ? "Close menu" : "Open menu"}
                        className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-elevated text-ink transition hover:border-signal"
                    >
                        <Icon name={open ? "close" : "menu"} className="h-4 w-4" />
                    </button>
                </div>
            </nav>

            {open && (
                <div
                    id="navbar-mobile"
                    className="animate-fade-in border-t border-line bg-panel px-4 py-3 sm:hidden"
                >
                    <div className="flex flex-col gap-1.5">
                        {user ? (
                            <>
                                <Link to="/dashboard" className={`${linkBase} ${linkIdle} w-full justify-start`}>
                                    <Icon name="chart" className="h-3.5 w-3.5" />
                                    Dashboard
                                </Link>
                                <Link to="/" className={`${linkBase} ${linkIdle} w-full justify-start`}>
                                    <Icon name="scissors" className="h-3.5 w-3.5" />
                                    New link
                                </Link>
                                <div className="my-1 border-t border-line pt-2">
                                    <p className="px-3 font-mono text-[11px] uppercase tracking-wider text-muted">
                                        Operator: <span className="text-ink">{user.userName}</span>
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-danger-line bg-danger-dim px-3 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-danger"
                                >
                                    <Icon name="logout" className="h-3.5 w-3.5" />
                                    Log out
                                </button>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className={`${linkBase} ${linkIdle} w-full justify-start`}>
                                    Log in
                                </Link>
                                <Link
                                    to="/register"
                                    className="mt-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-signal px-3 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-signal-ink"
                                >
                                    Sign up
                                    <Icon name="arrow-right" className="h-3.5 w-3.5" />
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
}
