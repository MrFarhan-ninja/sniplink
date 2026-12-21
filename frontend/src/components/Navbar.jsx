import { Link, useNavigate } from "@tanstack/react-router";
import { useAuth } from "../context/AuthContext";

const linkBase = "px-3 py-2 rounded-md text-sm font-medium transition-colors";
const linkIdle = "text-slate-600 hover:text-slate-900 hover:bg-slate-100";
const linkActive = "text-blue-700 bg-blue-50";

export default function Navbar() {
    const { user, loading, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate({ to: "/" });
    };

    return (
        <header className="bg-white border-b border-slate-200">
            <nav className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
               
            <Link to="/" className="flex items-center gap-2 text-lg font-bold text-slate-900">
    <img src="/logo-icon.svg" alt="" className="h-7 w-auto" />
    <span>
        Snip<span className="text-[#E9341D]">Link</span>
    </span>
</Link>

                <div className="flex items-center gap-1">
                    
                    {loading ? null : user ? (
                        <>
                            <Link
                                to="/dashboard"
                                className={`${linkBase} ${linkIdle}`}
                                activeProps={{ className: `${linkBase} ${linkActive}` }}
                            >
                                Dashboard
                            </Link>
                            <span className="hidden sm:inline text-sm text-slate-500 px-2">
                                {user.userName}
                            </span>
                            <button
                                onClick={handleLogout}
                                className="ml-1 px-3 py-2 rounded-md text-sm font-medium bg-slate-900 text-white hover:bg-slate-700"
                            >
                                Log out
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                to="/login"
                                className={`${linkBase} ${linkIdle}`}
                                activeProps={{ className: `${linkBase} ${linkActive}` }}
                            >
                                Log in
                            </Link>
                            <Link
                                to="/register"
                                className="ml-1 px-3 py-2 rounded-md text-sm font-medium bg-blue-600 text-white hover:bg-blue-700"
                            >
                                Sign up
                            </Link>
                        </>
                    )}
                </div>
            </nav>
        </header>
    );
}