import { useState } from "react";
import Icon from "./Icon";

export default function FormField({
    label,
    id,
    error,
    hint,
    type = "text",
    className = "",
    ...inputProps
}) {
    const isPassword = type === "password";
    const [showPassword, setShowPassword] = useState(false);
    const resolvedType = isPassword ? (showPassword ? "text" : "password") : type;

    return (
        <div className={className}>
            <label
                htmlFor={id}
                className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-muted"
            >
                {label}
            </label>
            <div className="relative mt-1.5">
                <input
                    id={id}
                    type={resolvedType}
                    aria-invalid={!!error}
                    aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
                    className={`w-full rounded-lg border bg-canvas px-3.5 py-2.5 font-mono text-sm text-ink outline-none transition placeholder:text-muted/60 focus:ring-2 ${
                        isPassword ? "pr-11" : ""
                    } ${
                        error
                            ? "border-danger focus:border-danger focus:ring-danger/25"
                            : "border-line focus:border-signal focus:ring-signal/25"
                    }`}
                    {...inputProps}
                />
                {isPassword && (
                    <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        aria-pressed={showPassword}
                        title={showPassword ? "Hide password" : "Show password"}
                        className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-lg text-muted transition hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/40"
                    >
                        <Icon name={showPassword ? "eye-off" : "eye"} className="h-4 w-4" />
                    </button>
                )}
            </div>
            {error ? (
                <p id={`${id}-error`} className="mt-1.5 font-mono text-xs text-danger">
                    {error}
                </p>
            ) : hint ? (
                <p id={`${id}-hint`} className="mt-1.5 font-mono text-[11px] text-muted">
                    {hint}
                </p>
            ) : null}
        </div>
    );
}
