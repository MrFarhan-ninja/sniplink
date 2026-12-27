// updated by alpha: lightweight toast system (context + fixed stack) for copy/delete/save feedback
import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import Icon from "./Icon";

const ToastContext = createContext(null);

const VARIANTS = {
    success: {
        icon: "check",
        ring: "border-emerald-200/80",
        chip: "bg-emerald-600 text-white",
        title: "text-emerald-900",
    },
    error: {
        icon: "alert",
        ring: "border-rose-200/80",
        chip: "bg-rose-600 text-white",
        title: "text-rose-900",
    },
    info: {
        icon: "sparkle",
        ring: "border-slate-200/80",
        chip: "bg-slate-900 text-white",
        title: "text-slate-900",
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
            // updated by alpha: cap the stack so repeated clicks never flood the screen
            setToasts((list) => [...list.slice(-2), { id, title, description, variant }]);
            timers.current.set(
                id,
                setTimeout(() => dismiss(id), 3800)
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
                            className={`animate-toast-in pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border ${skin.ring} bg-white/95 p-3.5 shadow-float backdrop-blur`}
                        >
                            <span
                                className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ${skin.chip}`}
                            >
                                <Icon name={skin.icon} className="h-3.5 w-3.5" strokeWidth={2.4} />
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className={`text-sm font-semibold ${skin.title}`}>{t.title}</p>
                                {t.description && (
                                    <p className="mt-0.5 truncate text-xs text-slate-500">{t.description}</p>
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={() => dismiss(t.id)}
                                aria-label="Dismiss notification"
                                className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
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
