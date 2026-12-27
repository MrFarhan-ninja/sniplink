import { Wordmark } from "./Brand";
import Icon from "./Icon";

const POINTS = [
    { code: "01", icon: "zap", text: "Shorten any URL in a single dispatch" },
    { code: "02", icon: "chart", text: "Track clicks, devices, and referrers per link" },
    { code: "03", icon: "shield", text: "Verified accounts with persistent custom aliases" },
];

export default function AuthCard({ title, subtitle, children, footer }) {
    return (
        <div className="relative min-h-[calc(100vh-4rem)] overflow-hidden bg-canvas">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                <div className="bg-terminal-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]" />
                <div className="absolute -top-32 left-1/2 h-80 w-[34rem] -translate-x-1/2 rounded-full bg-signal/10 blur-3xl" />
            </div>

            <div className="relative mx-auto grid max-w-5xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_minmax(0,26rem)] lg:py-16">
                <aside className="animate-fade-up hidden lg:block">
                    <div className="inline-flex items-center gap-3">
                        <span className="rounded bg-signal px-2 py-1 font-mono text-[11px] font-semibold tracking-wider text-signal-ink">
                            SL-01
                        </span>
                        <Wordmark size="md" />
                    </div>

                    <div className="mt-8 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-amberled">
                        <span>Operator Access Terminal</span>
                        <span>·</span>
                        <span>Auth Gate</span>
                    </div>

                    <h2 className="mt-3 text-4xl font-bold leading-[1.1] tracking-tight text-ink">
                        Links that stay{" "}
                        <span className="text-signal">short, fast, and measured.</span>
                    </h2>
                    <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
                        SnipLink keeps every route you shorten inside one control board, with QR codes
                        and real-time click telemetry attached to each link.
                    </p>

                    <ul className="mt-8 space-y-3">
                        {POINTS.map((p) => (
                            <li
                                key={p.code}
                                className="flex items-center gap-3 rounded-lg border border-line bg-panel px-4 py-3 text-sm text-ink shadow-card"
                            >
                                <span className="rounded border border-line bg-canvas px-1.5 py-0.5 font-mono text-[11px] text-amberled">
                                    {p.code}
                                </span>
                                <Icon name={p.icon} className="h-4 w-4 shrink-0 text-signal" />
                                <span>{p.text}</span>
                            </li>
                        ))}
                    </ul>
                </aside>

                <div className="animate-pop w-full">
                    <div className="overflow-hidden rounded-xl border border-line bg-panel shadow-card">
                        <div className="flex items-center justify-between border-b border-line bg-elevated/60 px-6 py-3 font-mono text-[11px] uppercase tracking-wider text-muted">
                            <span className="flex items-center gap-2">
                                <span className="led-dot h-1.5 w-1.5 rounded-full bg-signal" />
                                Access Panel
                            </span>
                            <span className="text-amberled">SL-AUTH</span>
                        </div>
                        <div className="p-6 sm:p-8">
                            <h1 className="text-2xl font-bold tracking-tight text-ink">{title}</h1>
                            {subtitle && (
                                <p className="mt-1.5 text-sm leading-relaxed text-muted">{subtitle}</p>
                            )}
                            <div className="mt-6">{children}</div>
                            {footer && (
                                <div className="mt-6 border-t border-line pt-5 text-center text-sm text-muted">
                                    {footer}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
