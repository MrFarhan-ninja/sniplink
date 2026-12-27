// updated by alpha: analytics page rebuilt with stat cards, segmented range control and refined charts
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { getUrlAnalytics } from "../../api/urls";
import { getErrorMessage } from "../../api/axios";
import CopyButton from "../../components/CopyButton";
import Icon from "../../components/Icon";

const RANGES = [7, 30, 90];

export const Route = createFileRoute("/_authed/analytics/$id")({
    // Anything other than 7, 30 or 90 becomes 30
    validateSearch: (search) => {
        const days = Number(search.days);
        return { days: RANGES.includes(days) ? days : 30 };
    },
    component: Analytics,
});

const stripScheme = (url) => url.replace(/^https?:\/\//, "");

// Day strings are UTC dates, so they are formatted as UTC to avoid shifting by one day
const formatDay = (date) =>
    new Date(`${date}T00:00:00Z`).toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
    });

function StatCard({ label, value, icon, accent = "brand" }) {
    const tones = {
        brand: "bg-brand-50 text-brand-600 ring-1 ring-brand-100",
        emerald: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100",
        slate: "bg-slate-900 text-white",
    };
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
                <span className={`grid h-8 w-8 place-items-center rounded-lg ${tones[accent]}`}>
                    <Icon name={icon} className="h-4 w-4" />
                </span>
            </div>
            <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
        </div>
    );
}

function ClicksChart({ daily }) {
    const peak = Math.max(...daily.map((d) => d.clicks));
    const max = Math.max(peak, 1);

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                    <Icon name="chart" className="h-4 w-4 text-slate-400" />
                    Clicks per day
                </h2>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                    peak {peak}
                </span>
            </div>
            <div
                role="img"
                aria-label={`Bar chart of clicks per day. The busiest day had ${peak} clicks.`}
                className="mt-4 flex h-40 items-end gap-px border-b border-slate-200"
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
                                    ? "rounded-t-sm bg-brand-500 group-hover:bg-brand-600"
                                    : "bg-slate-200"
                            }`}
                            style={{ height: d.clicks ? `${Math.max((d.clicks / max) * 100, 3)}%` : "2px" }}
                        />
                    </div>
                ))}
            </div>
            <div className="mt-2 flex justify-between text-xs text-slate-400">
                <span>{formatDay(daily[0].date)}</span>
                <span>Busiest day: {peak}</span>
                <span>{formatDay(daily[daily.length - 1].date)}</span>
            </div>
        </section>
    );
}

function Breakdown({ title, icon, rows, total, capitalize = false }) {
    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                <Icon name={icon} className="h-4 w-4 text-slate-400" />
                {title}
            </h2>
            {rows.length === 0 ? (
                <p className="mt-3 text-sm text-slate-400">No data yet</p>
            ) : (
                <ul className="mt-3 space-y-3">
                    {rows.map((r) => {
                        const pct = Math.round((r.clicks / total) * 100);
                        return (
                            <li key={r.name}>
                                <div className="flex justify-between gap-3 text-sm">
                                    <span className={`truncate text-slate-700 ${capitalize ? "capitalize" : ""}`}>
                                        {r.name}
                                    </span>
                                    <span className="shrink-0 tabular-nums text-slate-500">
                                        {r.clicks} · {pct}%
                                    </span>
                                </div>
                                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                                    <div
                                        className="h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-600"
                                        style={{ width: `${pct}%` }}
                                    />
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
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
        placeholderData: keepPreviousData, // keep the old numbers on screen while a new range loads
        refetchOnWindowFocus: "always",
    });

    const setDays = (d) => navigate({ search: { days: d } });

    return (
        <div>
            <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-slate-900"
            >
                <Icon name="arrow-left" className="h-4 w-4" />
                Back to your links
            </Link>

            {isPending && (
                <div className="mt-6 space-y-3" aria-busy="true">
                    <div className="skeleton h-12 w-72 rounded-xl" />
                    <div className="skeleton h-24 rounded-2xl" />
                    <div className="skeleton h-56 rounded-2xl" />
                </div>
            )}

            {isError && !data && (
                <div role="alert" className="mt-6 flex items-start gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
                    <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                        {getErrorMessage(error)}{" "}
                        <button onClick={() => refetch()} className="font-medium underline">
                            Try again
                        </button>
                    </span>
                </div>
            )}

            {data && (
                <>
                    <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-3">
                                <h1 className="truncate text-2xl font-bold tracking-tight text-slate-900">
                                    {stripScheme(data.link.shortUrl)}
                                </h1>
                                <CopyButton text={data.link.shortUrl} size="sm" />
                            </div>
                            <p
                                className="mt-1 max-w-xl truncate text-sm text-slate-500"
                                title={data.link.fullUrl}
                            >
                                Points to {data.link.fullUrl}
                            </p>
                        </div>

                        <div className="flex items-center gap-2">
                            <div
                                role="group"
                                aria-label="Date range"
                                className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5 shadow-sm"
                            >
                                {RANGES.map((r) => (
                                    <button
                                        key={r}
                                        onClick={() => setDays(r)}
                                        aria-pressed={days === r}
                                        className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                                            days === r
                                                ? "bg-slate-900 text-white shadow-sm"
                                                : "text-slate-600 hover:bg-slate-100"
                                        }`}
                                    >
                                        {r}d
                                    </button>
                                ))}
                            </div>
                            <button
                                onClick={() => refetch()}
                                disabled={isFetching}
                                aria-label="Refresh analytics"
                                className="grid h-9 w-9 place-items-center rounded-lg border border-slate-300 bg-white text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
                            >
                                <Icon name="refresh" className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
                            </button>
                        </div>
                    </div>

                    <div className={`transition-opacity ${isPlaceholderData ? "opacity-60" : ""}`}>
                        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <StatCard
                                label={`Clicks, last ${data.range} days`}
                                value={data.summary.clicks}
                                icon="trending"
                            />
                            <StatCard label="Unique visitors" value={data.summary.uniqueVisitors} icon="user" accent="emerald" />
                            <StatCard label="All-time clicks" value={data.link.allTimeClicks} icon="zap" accent="slate" />
                        </div>

                        {data.summary.clicks === 0 ? (
                            <div className="mt-6 rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
                                <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-500">
                                    <Icon name="clock" className="h-6 w-6" />
                                </span>
                                <p className="mt-4 font-semibold text-slate-800">
                                    No clicks in the last {data.range} days
                                </p>
                                <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                                    Open your short link and refresh this page. Visits from link-preview
                                    bots, such as WhatsApp or Slack, are not counted.
                                </p>
                            </div>
                        ) : (
                            <>
                                <div className="mt-6">
                                    <ClicksChart daily={data.daily} />
                                </div>
                                <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <Breakdown
                                        title="Where clicks came from"
                                        icon="globe"
                                        rows={data.referrers}
                                        total={data.summary.clicks}
                                    />
                                    <Breakdown
                                        title="Devices"
                                        icon="device"
                                        rows={data.devices}
                                        total={data.summary.clicks}
                                        capitalize
                                    />
                                    <Breakdown
                                        title="Browsers"
                                        icon="globe"
                                        rows={data.browsers}
                                        total={data.summary.clicks}
                                    />
                                    <Breakdown
                                        title="Operating systems"
                                        icon="device"
                                        rows={data.os}
                                        total={data.summary.clicks}
                                    />
                                </div>
                                <p className="mt-6 text-xs leading-relaxed text-slate-400">
                                    Detailed click records are kept for 90 days. Days are counted in UTC.
                                    Visits from messaging apps usually show as "direct", because those apps
                                    don't say where the click came from.
                                </p>
                            </>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
