import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { getUrlAnalytics } from "../../api/urls";
import { getErrorMessage } from "../../api/axios";
import CopyButton from "../../components/CopyButton";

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

function StatCard({ label, value }) {
    return (
        <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-sm text-slate-500">{label}</p>
            <p className="text-2xl font-bold text-slate-900">{value}</p>
        </div>
    );
}

function ClicksChart({ daily }) {
    const peak = Math.max(...daily.map((d) => d.clicks));
    const max = Math.max(peak, 1);

    return (
        <section className="bg-white border border-slate-200 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-slate-900">Clicks per day</h2>
            <div
                role="img"
                aria-label={`Bar chart of clicks per day. The busiest day had ${peak} clicks.`}
                className="mt-4 flex items-end gap-px h-40 border-b border-slate-200"
            >
                {daily.map((d) => (
                    <div
                        key={d.date}
                        title={`${formatDay(d.date)}: ${d.clicks} click${d.clicks === 1 ? "" : "s"}`}
                        className="flex-1 h-full flex items-end"
                    >
                        <div
                            className={`w-full ${
                                d.clicks ? "bg-blue-500 hover:bg-blue-600 rounded-t-sm" : "bg-slate-200"
                            }`}
                            style={{ height: d.clicks ? `${Math.max((d.clicks / max) * 100, 3)}%` : "2px" }}
                        />
                    </div>
                ))}
            </div>
            <div className="mt-1 flex justify-between text-xs text-slate-400">
                <span>{formatDay(daily[0].date)}</span>
                <span>Busiest day: {peak}</span>
                <span>{formatDay(daily[daily.length - 1].date)}</span>
            </div>
        </section>
    );
}

function Breakdown({ title, rows, total, capitalize = false }) {
    return (
        <section className="bg-white border border-slate-200 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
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
                                    <span className="shrink-0 text-slate-500">
                                        {r.clicks} · {pct}%
                                    </span>
                                </div>
                                <div className="mt-1 h-1.5 rounded bg-slate-100">
                                    <div className="h-1.5 rounded bg-blue-500" style={{ width: `${pct}%` }} />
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
        <div className="max-w-5xl mx-auto px-4 py-10">
            <Link to="/dashboard" className="text-sm text-blue-600 hover:underline">
                ← Back to your links
            </Link>

            {isPending && (
                <div className="mt-6 space-y-3" aria-busy="true">
                    <div className="h-10 w-72 rounded-lg bg-slate-200 animate-pulse" />
                    <div className="h-24 rounded-lg bg-slate-200 animate-pulse" />
                    <div className="h-48 rounded-lg bg-slate-200 animate-pulse" />
                </div>
            )}

            {isError && !data && (
                <div role="alert" className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                    {getErrorMessage(error)}{" "}
                    <button onClick={() => refetch()} className="underline">
                        Try again
                    </button>
                </div>
            )}

            {data && (
                <>
                    <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
                        <div className="min-w-0">
                            <div className="flex items-center gap-3">
                                <h1 className="truncate text-2xl font-bold text-slate-900">
                                    {stripScheme(data.link.shortUrl)}
                                </h1>
                                <CopyButton text={data.link.shortUrl} />
                            </div>
                            <p className="mt-1 max-w-xl truncate text-sm text-slate-500" title={data.link.fullUrl}>
                                Points to {data.link.fullUrl}
                            </p>
                        </div>

                        <div className="flex items-center gap-2">
                            <div className="inline-flex rounded-md border border-slate-300 bg-white p-0.5">
                                {RANGES.map((r) => (
                                    <button
                                        key={r}
                                        onClick={() => setDays(r)}
                                        aria-pressed={days === r}
                                        className={`rounded px-3 py-1.5 text-sm ${
                                            days === r
                                                ? "bg-blue-600 text-white"
                                                : "text-slate-600 hover:bg-slate-100"
                                        }`}
                                    >
                                        {r} days
                                    </button>
                                ))}
                            </div>
                            <button
                                onClick={() => refetch()}
                                disabled={isFetching}
                                className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                            >
                                {isFetching ? "Refreshing..." : "Refresh"}
                            </button>
                        </div>
                    </div>

                    <div className={`transition-opacity ${isPlaceholderData ? "opacity-60" : ""}`}>
                        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <StatCard label={`Clicks, last ${data.range} days`} value={data.summary.clicks} />
                            <StatCard label="Unique visitors" value={data.summary.uniqueVisitors} />
                            <StatCard label="All-time clicks" value={data.link.allTimeClicks} />
                        </div>

                        {data.summary.clicks === 0 ? (
                            <div className="mt-6 rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
                                <p className="text-slate-700">No clicks in the last {data.range} days.</p>
                                <p className="mt-2 text-sm text-slate-500">
                                    Open your short link and refresh this page. Visits from link-preview bots, such
                                    as WhatsApp or Slack, are not counted.
                                </p>
                            </div>
                        ) : (
                            <>
                                <div className="mt-6">
                                    <ClicksChart daily={data.daily} />
                                </div>
                                <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
                                    <Breakdown title="Where clicks came from" rows={data.referrers} total={data.summary.clicks} />
                                    <Breakdown title="Devices" rows={data.devices} total={data.summary.clicks} capitalize />
                                    <Breakdown title="Browsers" rows={data.browsers} total={data.summary.clicks} />
                                    <Breakdown title="Operating systems" rows={data.os} total={data.summary.clicks} />
                                </div>
                                <p className="mt-6 text-xs text-slate-400">
                                    Detailed click records are kept for 90 days. Days are counted in UTC. Visits from
                                    messaging apps usually show as "direct", because those apps don't say where the
                                    click came from.
                                </p>
                            </>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}