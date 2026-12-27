import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { getUrlAnalytics } from "../../api/urls";
import { getErrorMessage } from "../../api/axios";
import CopyButton from "../../components/CopyButton";
import Icon from "../../components/Icon";

const RANGES = [7, 30, 90];

export const Route = createFileRoute("/_authed/analytics/$id")({
    validateSearch: (search) => {
        const days = Number(search.days);
        return { days: RANGES.includes(days) ? days : 30 };
    },
    component: Analytics,
});

const stripScheme = (url) => url.replace(/^https?:\/\//, "");

const formatDay = (date) =>
    new Date(`${date}T00:00:00Z`).toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
    });

function StatCard({ label, value, code, icon, tone = "signal" }) {
    const iconTone = {
        signal: "border-signal-line bg-signal-dim text-signal",
        amber: "border-amberled-line bg-amberled-dim text-amberled",
        neutral: "border-line bg-elevated text-ink",
    };
    return (
        <div className="rounded-xl border border-line bg-panel p-4 shadow-card">
            <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-muted">
                    {label}
                </p>
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border ${iconTone[tone]}`}>
                    <Icon name={icon} className="h-4 w-4" />
                </span>
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-2">
                <p className="font-mono text-3xl font-bold tabular-nums tracking-tight text-ink">
                    {value}
                </p>
                <span className="font-mono text-[10px] text-muted">{code}</span>
            </div>
        </div>
    );
}

function ClicksChart({ daily }) {
    const peak = Math.max(...daily.map((d) => d.clicks));
    const max = Math.max(peak, 1);

    return (
        <section className="overflow-hidden rounded-xl border border-line bg-panel shadow-card">
            <div className="flex items-center justify-between border-b border-line bg-elevated/50 px-5 py-3 font-mono text-xs">
                <h2 className="flex items-center gap-2 font-semibold uppercase tracking-wider text-ink">
                    <Icon name="chart" className="h-4 w-4 text-signal" />
                    Clicks per day
                </h2>
                <span className="rounded border border-amberled-line bg-amberled-dim px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amberled">
                    Peak {peak}
                </span>
            </div>
            <div className="p-5">
                <div
                    role="img"
                    aria-label={`Bar chart of clicks per day. The busiest day had ${peak} clicks.`}
                    className="flex h-44 items-end gap-[2px] border-b border-line"
                >
                    {daily.map((d) => (
                        <div
                            key={d.date}
                            title={`${formatDay(d.date)}: ${d.clicks} click${d.clicks === 1 ? "" : "s"}`}
                            className="group flex h-full flex-1 items-end"
                        >
                            <div
                                className={`w-full transition-colors ${
                                    d.clicks
                                        ? "rounded-t-sm bg-signal group-hover:bg-amberled"
                                        : "bg-line"
                                }`}
                                style={{ height: d.clicks ? `${Math.max((d.clicks / max) * 100, 4)}%` : "2px" }}
                            />
                        </div>
                    ))}
                </div>
                <div className="mt-2.5 flex justify-between font-mono text-[11px] text-muted">
                    <span>{formatDay(daily[0].date)}</span>
                    <span className="text-amberled">BUSIEST DAY: {peak}</span>
                    <span>{formatDay(daily[daily.length - 1].date)}</span>
                </div>
            </div>
        </section>
    );
}

function Breakdown({ title, icon, rows, total, capitalize = false, barTone = "signal" }) {
    const barClass = barTone === "amber" ? "bg-amberled" : "bg-signal";
    return (
        <section className="overflow-hidden rounded-xl border border-line bg-panel shadow-card">
            <div className="flex items-center justify-between border-b border-line bg-elevated/50 px-5 py-3 font-mono text-xs">
                <h2 className="flex items-center gap-2 font-semibold uppercase tracking-wider text-ink">
                    <Icon name={icon} className="h-3.5 w-3.5 text-muted" />
                    {title}
                </h2>
                <span className="text-[10px] text-muted">{rows.length} ENTRIES</span>
            </div>
            <div className="p-5">
                {rows.length === 0 ? (
                    <p className="font-mono text-xs text-muted">No telemetry recorded yet.</p>
                ) : (
                    <ul className="space-y-3.5">
                        {rows.map((r) => {
                            const pct = Math.round((r.clicks / total) * 100);
                            return (
                                <li key={r.name}>
                                    <div className="flex justify-between gap-3 font-mono text-xs">
                                        <span className={`truncate text-ink ${capitalize ? "capitalize" : ""}`}>
                                            {r.name}
                                        </span>
                                        <span className="shrink-0 tabular-nums text-muted">
                                            {r.clicks} · <span className="text-ink">{pct}%</span>
                                        </span>
                                    </div>
                                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-elevated">
                                        <div
                                            className={`h-full rounded-full ${barClass}`}
                                            style={{ width: `${pct}%` }}
                                        />
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
        </section>
    );
}

function Analytics() {
    const { id } = Route.useParams();
    const { days } = Route.useSearch();
    const navigate = Route.useNavigate();

    const { data, isPending, isError, error, refetch, isFetching, isPlaceholderData } = useQuery({
        queryKey: ["analytics", id, days],
        queryFn: async () => (await getUrlAnalytics(id, days)).data,
        placeholderData: keepPreviousData,
        refetchOnWindowFocus: "always",
    });

    const setDays = (d) => navigate({ search: { days: d } });

    return (
        <div className="space-y-6">
            <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 font-mono text-xs font-medium uppercase tracking-wider text-muted transition hover:text-signal"
            >
                <Icon name="arrow-left" className="h-3.5 w-3.5" />
                Back to departure board
            </Link>

            {isPending && (
                <div className="space-y-4" aria-busy="true">
                    <div className="skeleton h-24 rounded-xl border border-line" />
                    <div className="grid gap-4 sm:grid-cols-3">
                        {[0, 1, 2].map((i) => (
                            <div key={i} className="skeleton h-28 rounded-xl border border-line" />
                        ))}
                    </div>
                    <div className="skeleton h-56 rounded-xl border border-line" />
                </div>
            )}

            {isError && !data && (
                <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-danger-line bg-danger-dim px-4 py-3 text-sm text-danger"
                >
                    <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                        {getErrorMessage(error)}{" "}
                        <button onClick={() => refetch()} className="font-semibold underline">
                            Try again
                        </button>
                    </span>
                </div>
            )}

            {data && (
                <>
                    <div className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-line bg-panel p-5 shadow-card sm:p-6">
                        <div className="min-w-0">
                            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-amberled">
                                Route Telemetry · Live
                            </p>
                            <div className="mt-1.5 flex flex-wrap items-center gap-3">
                                <h1 className="truncate font-mono text-xl font-bold tracking-tight text-ink sm:text-2xl">
                                    {stripScheme(data.link.shortUrl)}
                                </h1>
                                <CopyButton text={data.link.shortUrl} size="sm" />
                            </div>
                            <p
                                className="mt-1.5 max-w-xl truncate font-mono text-xs text-muted"
                                title={data.link.fullUrl}
                            >
                                → {data.link.fullUrl}
                            </p>
                        </div>

                        <div className="flex items-center gap-2">
                            <div
                                role="group"
                                aria-label="Date range"
                                className="inline-flex rounded-lg border border-line bg-canvas p-0.5"
                            >
                                {RANGES.map((r) => (
                                    <button
                                        key={r}
                                        type="button"
                                        onClick={() => setDays(r)}
                                        aria-pressed={days === r}
                                        className={`rounded-md px-3 py-1.5 font-mono text-xs font-semibold transition ${
                                            days === r
                                                ? "bg-signal text-signal-ink"
                                                : "text-muted hover:text-ink"
                                        }`}
                                    >
                                        {r}D
                                    </button>
                                ))}
                            </div>
                            <button
                                type="button"
                                onClick={() => refetch()}
                                disabled={isFetching}
                                aria-label="Refresh analytics"
                                className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-elevated text-ink transition hover:border-signal hover:text-signal disabled:opacity-60"
                            >
                                <Icon name="refresh" className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
                            </button>
                        </div>
                    </div>

                    <div className={`space-y-6 transition-opacity ${isPlaceholderData ? "opacity-60" : ""}`}>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <StatCard
                                label={`Clicks · ${data.range}d`}
                                value={data.summary.clicks}
                                code="WINDOW"
                                icon="trending"
                                tone="signal"
                            />
                            <StatCard
                                label="Unique visitors"
                                value={data.summary.uniqueVisitors}
                                code="DISTINCT"
                                icon="user"
                                tone="amber"
                            />
                            <StatCard
                                label="All-time clicks"
                                value={data.link.allTimeClicks}
                                code="TOTAL"
                                icon="zap"
                                tone="neutral"
                            />
                        </div>

                        {data.summary.clicks === 0 ? (
                            <div className="rounded-xl border border-line bg-panel px-6 py-14 text-center shadow-card">
                                <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl border border-line bg-elevated text-muted">
                                    <Icon name="clock" className="h-6 w-6" />
                                </span>
                                <p className="mt-4 text-base font-bold text-ink">
                                    No clicks in the last {data.range} days
                                </p>
                                <p className="mx-auto mt-1.5 max-w-md text-sm text-muted">
                                    Open your short link and refresh this view. Automated link-preview bots
                                    (WhatsApp, Slack, etc.) are filtered out.
                                </p>
                            </div>
                        ) : (
                            <>
                                <ClicksChart daily={data.daily} />

                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <Breakdown
                                        title="Where clicks came from"
                                        icon="globe"
                                        rows={data.referrers}
                                        total={data.summary.clicks}
                                        barTone="signal"
                                    />
                                    <Breakdown
                                        title="Devices"
                                        icon="device"
                                        rows={data.devices}
                                        total={data.summary.clicks}
                                        capitalize
                                        barTone="amber"
                                    />
                                    <Breakdown
                                        title="Browsers"
                                        icon="globe"
                                        rows={data.browsers}
                                        total={data.summary.clicks}
                                        barTone="signal"
                                    />
                                    <Breakdown
                                        title="Operating systems"
                                        icon="device"
                                        rows={data.os}
                                        total={data.summary.clicks}
                                        barTone="amber"
                                    />
                                </div>

                                <p className="font-mono text-[11px] leading-relaxed text-muted">
                                    Detailed click records are kept for 90 days (UTC). Visits from messaging
                                    apps typically report as &quot;direct&quot; when no referrer header is
                                    sent.
                                </p>
                            </>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
