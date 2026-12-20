export default function FormField({ label, id, error, hint, ...inputProps }) {
    return (
        <div>
            <label htmlFor={id} className="block text-sm font-medium text-slate-700">
                {label}
            </label>
            <input
                id={id}
                aria-invalid={!!error}
                aria-describedby={error ? `${id}-error` : undefined}
                className={`mt-1 w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 ${
                    error
                        ? "border-red-400 focus:ring-red-200"
                        : "border-slate-300 focus:border-blue-500 focus:ring-blue-100"
                }`}
                {...inputProps}
            />
            {error ? (
                <p id={`${id}-error`} className="mt-1 text-xs text-red-600">
                    {error}
                </p>
            ) : hint ? (
                <p className="mt-1 text-xs text-slate-400">{hint}</p>
            ) : null}
        </div>
    );
}