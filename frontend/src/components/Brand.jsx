import { Link } from "@tanstack/react-router";
import { useTheme } from "../context/ThemeContext";

export function BrandMark({ size = "md", className = "" }) {
    const dim = size === "sm" ? "h-6 w-auto" : size === "lg" ? "h-9 w-auto" : "h-7 w-auto";
    return (
        <img
            src="/logo-icon.svg"
            alt=""
            aria-hidden="true"
            className={`${dim} shrink-0 select-none ${className}`}
        />
    );
}

export function Wordmark({ size = "md", className = "" }) {
    const { isDark } = useTheme();
    const height = size === "sm" ? "h-6" : size === "lg" ? "h-9" : "h-7";
    return (
        <img
            src={isDark ? "/logo-dark.svg" : "/logo-light.svg"}
            alt="SnipLink"
            className={`${height} w-auto shrink-0 select-none ${className}`}
        />
    );
}

export default function Brand({ to = "/", size = "md", showBadge = false, showSubtitle = false }) {
    return (
        <Link
            to={to}
            aria-label="SnipLink home"
            className="group inline-flex items-center gap-3 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-signal/40"
        >
            {showBadge && (
                <span className="hidden rounded bg-signal px-2 py-1 font-mono text-[11px] font-semibold tracking-wider text-signal-ink sm:inline-block">
                    SL-01
                </span>
            )}
            <Wordmark size={size} />
            {showSubtitle && (
                <span className="hidden border-l border-line pl-3 font-mono text-[11px] tracking-wider text-muted md:inline">
                    LINK CONTROL CENTER
                </span>
            )}
        </Link>
    );
}
