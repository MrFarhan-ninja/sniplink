import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import Icon from "./Icon";

const ToastContext = createContext(null);

const VARIANTS = {
    success: {
        icon: "check",
        border: "border-signal-line",
        chip: "bg-signal text-signal-ink",
        title: "text-signal",
    },
    error: {
        icon: "alert",
        border: "border-danger-line",
        chip: "bg-danger text-white",
        title: "text-danger",
    },
    info: {
        icon: "sparkle",
        border: "border-amberled-line",
        chip: "bg-amberled text-signal-ink",
        title: "text-amberled",
    },
};

let counter = 0;

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);
    const timers = useRef(new Map());

    const dismiss = useCallback((id) => {
        setToasts((list) => list.filter((t) => t.id !== id));
        const timer = timers.current.get(id);
        if (timer) {
            clearTimeout(timer);
            timers.current.delete(id);
        }
    }, []);

    const push = useCallback(
        ({ title, description, variant = "success" }) => {
            const id = ++counter;
            setToasts((list) => [...list.slice(-2), { id, title, description, variant }]);
            timers.current.set(
                id,
                setTimeout(() => dismiss(id), 3600)
            );
            return id;
        },
        [dismiss]
    );

    const value = useMemo(() => ({ push, dismiss }), [push, dismiss]);

    return (
        <ToastContext.Provider value={value}>
            {children}

            <div
                aria-live="polite"
                aria-atomic="false"
                className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-center gap-2 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:items-end"
            >
                {toasts.map((t) => {
                    const skin = VARIANTS[t.variant] ?? VARIANTS.info;
                    return (
                        <div
                            key={t.id}
                            role="status"
                            className={`animate-toast-in pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border ${skin.border} bg-panel/95 p-3.5 shadow-float backdrop-blur`}
                        >
                            <span
                                className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md ${skin.chip}`}
                            >
                                <Icon name={skin.icon} className="h-3.5 w-3.5" strokeWidth={2.4} />
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className={`font-mono text-xs font-semibold tracking-wider ${skin.title}`}>
                                    {t.title}
                                </p>
                                {t.description && (
                                    <p className="mt-0.5 truncate font-mono text-[11px] text-muted">
                                        {t.description}
                                    </p>
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={() => dismiss(t.id)}
                                aria-label="Dismiss notification"
                                className="rounded-md p-1 text-muted transition hover:bg-elevated hover:text-ink"
                            >
                                <Icon name="close" className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    );
                })}
            </div>
        </ToastContext.Provider>
    );
}

export function useToast() {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
    return ctx;
}
