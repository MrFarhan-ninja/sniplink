// updated by alpha: restyled logo fields with consistent focus rings and error affordances
export default function FormField({ label, id, error, hint, className = "", ...inputProps }) {
    return (
        <div className={className}>
            <label htmlFor={id} className="block text-sm font-medium text-slate-700">
                {label}
            </label>
            <input
                id={id}
                aria-invalid={!!error}
                aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
                className={`mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:ring-4 ${
                    error
                        ? "border-rose-400 focus:border-rose-500 focus:ring-rose-100"
                        : "border-slate-300 focus:border-brand-500 focus:ring-brand-100"
                }`}
                {...inputProps}
            />
            {error ? (
                <p id={`${id}-error`} className="mt-1.5 flex items-start gap-1 text-xs font-medium text-rose-600">
                    {error}
                </p>
            ) : hint ? (
                <p id={`${id}-hint`} className="mt-1.5 text-xs text-slate-400">
                    {hint}
                </p>
            ) : null}
        </div>
    );
}
