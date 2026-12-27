// updated by alpha: split-screen auth layout with a brand panel and labelled, accessible form card
import { BrandMark, Wordmark } from "./Brand";
import Icon from "./Icon";

const POINTS = [
    { icon: "zap", text: "Shorten any link in a single keystroke" },
    { icon: "chart", text: "See clicks, devices and referrers per link" },
    { icon: "shield", text: "Verified accounts, expiring guest links" },
];

export default function AuthCard({ title, subtitle, children, footer }) {
    return (
        <div className="relative min-h-[calc(100vh-4rem)] overflow-hidden">
            {/* updated by alpha: soft brand wash behind the auth pages */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
                <div className="absolute -top-40 left-1/2 h-[26rem] w-[26rem] -translate-x-1/2 rounded-full bg-brand-200/40 blur-3xl" />
                <div className="absolute -bottom-40 right-0 h-[22rem] w-[22rem] rounded-full bg-amber-100/60 blur-3xl" />
            </div>

            <div className="mx-auto grid max-w-5xl items-center gap-10 px-4 py-10 lg:grid-cols-[1fr_minmax(0,26rem)] lg:py-16">
                {/* updated by alpha: brand story panel, hidden on small screens to keep the form above the fold */}
                <aside className="animate-fade-up hidden lg:block">
                    <div className="flex items-center gap-3">
                        <BrandMark />
                        <Wordmark />
                    </div>
                    <h2 className="mt-8 text-3xl font-bold leading-tight tracking-tight text-slate-900">
                        Links that stay
                        <span className="text-gradient-brand"> short, fast and measured</span>.
                    </h2>
                    <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
                        SnipLink keeps every link you shorten in one place, with QR codes and click
                        analytics attached to each one.
                    </p>
                    <ul className="mt-8 space-y-3">
                        {POINTS.map((p) => (
                            <li key={p.text} className="flex items-center gap-3 text-sm text-slate-700">
                                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white text-brand-600 shadow-sm ring-1 ring-slate-200">
                                    <Icon name={p.icon} className="h-4 w-4" />
                                </span>
                                {p.text}
                            </li>
                        ))}
                    </ul>
                </aside>

                <div className="animate-pop w-full">
                    <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-card backdrop-blur sm:p-8">
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
                        {subtitle && <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{subtitle}</p>}
                        <div className="mt-7">{children}</div>
                        {footer && (
                            <div className="mt-7 border-t border-slate-100 pt-5 text-center text-sm text-slate-500">
                                {footer}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
