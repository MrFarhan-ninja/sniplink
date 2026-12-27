import { useTheme } from "../context/ThemeContext";
import Icon from "./Icon";

export default function ThemeToggle({ compact = false, className = "" }) {
    const { isDark, toggleTheme } = useTheme();
    const label = isDark ? "Switch to light mode" : "Switch to dark mode";

    return (
        <button
            type="button"
            onClick={toggleTheme}
            aria-label={label}
            title={label}
            className={`inline-flex items-center gap-1.5 rounded-lg border border-line bg-elevated font-mono text-xs font-medium text-muted transition hover:border-signal hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/40 ${
                compact ? "h-9 w-9 justify-center" : "h-9 px-3"
            } ${className}`}
        >
            <Icon name={isDark ? "sun" : "moon"} className="h-3.5 w-3.5 shrink-0 text-amberled" />
            {!compact && <span>{isDark ? "DARK" : "LIGHT"}</span>}
        </button>
    );
}
