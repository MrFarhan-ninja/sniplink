export default function AuthCard({ title, subtitle, children, footer }) {
    return (
        <div className="min-h-[calc(100vh-3.5rem)] grid place-items-center px-4 py-10">
            <div className="w-full max-w-sm bg-white border border-slate-200 rounded-xl shadow-sm p-6">
                <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
                {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
                <div className="mt-6">{children}</div>
                {footer && <div className="mt-6 text-sm text-center text-slate-500">{footer}</div>}
            </div>
        </div>
    );
}