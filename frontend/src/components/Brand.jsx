// updated by alpha: brand mark used by the navbar, sidebar and auth panel
import { Link } from "@tanstack/react-router";

export function BrandMark({ size = "md" }) {
    const box = size === "sm" ? "h-8 w-8 rounded-lg" : "h-9 w-9 rounded-xl";
    const glyph = size === "sm" ? "h-4 w-4" : "h-5 w-5";
    return (
        <span
            className={`grid place-items-center ${box} bg-gradient-to-br from-brand-500 via-brand-600 to-brand-700 text-white shadow-sm ring-1 ring-brand-700/20`}
        >
            <svg viewBox="0 0 24 24" fill="none" className={glyph} aria-hidden="true">
                <path
                    d="M9.5 14.5 14.5 9.5"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                />
                <path
                    d="M12.8 6.6l1.9-1.9a3.9 3.9 0 0 1 5.5 5.5l-1.9 1.9"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                />
                <path
                    d="M11.2 17.4l-1.9 1.9a3.9 3.9 0 0 1-5.5-5.5l1.9-1.9"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                />
            </svg>
        </span>
    );
}

export function Wordmark({ size = "md", tone = "dark" }) {
    const text = size === "sm" ? "text-base" : "text-lg";
    return (
        <span className={`${text} font-extrabold tracking-tight ${tone === "light" ? "text-white" : "text-slate-900"}`}>
            Snip<span className="text-brand-600">Link</span>
        </span>
    );
}

// updated by alpha: convenience wrapper so every surface links home consistently
export default function Brand({ to = "/", size = "md", tone = "dark" }) {
    return (
        <Link to={to} className="group flex items-center gap-2.5 outline-none" aria-label="SnipLink home">
            <BrandMark size={size} />
            <Wordmark size={size} tone={tone} />
        </Link>
    );
}
