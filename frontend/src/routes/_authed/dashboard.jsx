import { useState } from "react";
import { keepPreviousData, useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { getMyUrls, deleteUrl } from "../../api/urls";
import { getErrorMessage } from "../../api/axios";
import CopyButton from "../../components/CopyButton";
import Icon from "../../components/Icon";
import { useToast } from "../../components/Toast";

const PAGE_SIZE = 10;

export const Route = createFileRoute("/_authed/dashboard")({
    validateSearch: (search) => {
        const page = Math.floor(Number(search.page));
        return { page: Number.isFinite(page) && page > 0 ? page : 1 };
    },
    component: Dashboard,
});

const formatDate = (iso) =>
    new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

const stripScheme = (url) => url.replace(/^https?:\/\//, "");

const formatRouteCode = (index) => `SL-${String(index).padStart(2, "0")}`;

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

function Dashboard() {
    const { page } = Route.useSearch();
    const navigate = Route.useNavigate();
    const queryClient = useQueryClient();
    const toast = useToast();

    const [confirmId, setConfirmId] = useState(null);
    const [deleteError, setDeleteError] = useState("");

    const { data, isPending, isError, error, refetch, isFetching, isPlaceholderData } = useQuery({
        queryKey: ["my-urls", page],
        queryFn: async () => (await getMyUrls({ page, limit: PAGE_SIZE })).data,
        placeholderData: keepPreviousData,
        refetchOnWindowFocus: "always",
    });

    const goToPage = (p) => {
        setConfirmId(null);
        navigate({ search: { page: p } });
    };

    const urls = data?.urls ?? [];
    const stats = data?.stats;
    const totalPages = data?.pagination.totalPages ?? 1;
    const firstShown = (page - 1) * PAGE_SIZE + 1;

    const deleteMutation = useMutation({
        mutationFn: (id) => deleteUrl(id),
        onSuccess: () => {
            setConfirmId(null);
            setDeleteError("");
            if (urls.length === 1 && page > 1) goToPage(page - 1);
            toast.push({ title: "ROUTE DELETED", variant: "success" });
        },
        onError: (err) => {
            setConfirmId(null);
            setDeleteError(getErrorMessage(err));
            toast.push({
                title: "DELETE FAILED",
                description: getErrorMessage(err),
                variant: "error",
            });
        },
        onSettled: () => queryClient.invalidateQueries({ queryKey: ["my-urls"] }),
    });

    return (
        <div className="space-y-6">
            {/* Workspace Header */}
            <div className="flex flex-wrap items-end justify-between gap-4 rounded-xl border border-line bg-panel p-5 shadow-card sm:p-6">
                <div>
                    <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-amberled">
                        <span>Workspace</span>
                        <span>·</span>
                        <span>Departure Board</span>
                    </div>
                    <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                        Your links
                    </h1>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => refetch()}
                        disabled={isFetching}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-elevated px-3.5 py-2 font-mono text-xs font-medium uppercase tracking-wider text-ink transition hover:border-signal hover:text-signal disabled:opacity-60"
                    >
                        <Icon name="refresh" className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
                        {isFetching ? "Syncing" : "Refresh"}
                    </button>
                    <Link
                        to="/"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-signal px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-signal-ink transition hover:bg-signal-hover"
                    >
                        <Icon name="scissors" className="h-3.5 w-3.5" />
                        New link
                    </Link>
                </div>
            </div>

            {isPending && (
                <div className="space-y-4" aria-busy="true">
                    <div className="grid gap-4 sm:grid-cols-3">
                        {[0, 1, 2].map((i) => (
                            <div key={i} className="skeleton h-28 rounded-xl border border-line" />
                        ))}
                    </div>
                    <div className="space-y-2 rounded-xl border border-line bg-panel p-4">
                        {[0, 1, 2, 3].map((i) => (
                            <div key={i} className="skeleton h-14 rounded-lg" />
                        ))}
                    </div>
                </div>
            )}

            {isError && (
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

            {deleteError && (
                <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-danger-line bg-danger-dim px-4 py-3 text-sm text-danger"
                >
                    <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{deleteError}</span>
                </div>
            )}

            {stats && stats.totalLinks === 0 && (
                <div className="overflow-hidden rounded-xl border border-line bg-panel shadow-card">
                    <div className="flex items-center justify-between border-b border-line bg-elevated/50 px-6 py-3 font-mono text-xs">
                        <span className="font-semibold text-ink">DEPARTURE BOARD · LIVE ROUTES</span>
                        <span className="text-muted">0 ACTIVE</span>
                    </div>
                    <div className="px-6 py-16 text-center">
                        <span className="mx-auto grid h-14 w-14 place-items-center rounded-xl border border-signal-line bg-signal-dim text-signal">
                            <Icon name="link" className="h-6 w-6" />
                        </span>
                        <p className="mt-5 font-mono text-xs uppercase tracking-widest text-amberled">
                            Standby · Board Empty
                        </p>
                        <h2 className="mt-2 text-xl font-bold text-ink">No links yet</h2>
                        <p className="mx-auto mt-1.5 max-w-sm text-sm text-muted">
                            Dispatch your first URL and it will appear on this board with live click counts
                            and telemetry.
                        </p>
                        <Link
                            to="/"
                            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-signal px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-signal-ink transition hover:bg-signal-hover"
                        >
                            <Icon name="scissors" className="h-4 w-4" />
                            Shorten a link
                        </Link>
                    </div>
                </div>
            )}

            {stats && stats.totalLinks > 0 && urls.length === 0 && (
                <div className="rounded-xl border border-line bg-panel px-6 py-14 text-center shadow-card">
                    <p className="font-mono text-sm text-muted">No routes found on page {page}.</p>
                    <button
                        type="button"
                        onClick={() => goToPage(1)}
                        className="mt-3 font-mono text-xs font-semibold uppercase tracking-wider text-signal hover:underline"
                    >
                        Return to page 1
                    </button>
                </div>
            )}

            {stats && urls.length > 0 && (
                <>
                    <div className="grid gap-4 sm:grid-cols-3">
                        <StatCard
                            label="Total links"
                            value={stats.totalLinks}
                            code="ROUTES"
                            icon="link"
                            tone="amber"
                        />
                        <StatCard
                            label="Total clicks"
                            value={stats.totalClicks}
                            code="ALL-TIME"
                            icon="trending"
                            tone="signal"
                        />
                        <StatCard
                            label="Board page"
                            value={`${page}/${totalPages}`}
                            code={`${urls.length} SHOWN`}
                            icon="chart"
                            tone="neutral"
                        />
                    </div>

                    <section
                        className={`overflow-hidden rounded-xl border border-line bg-panel shadow-card transition-opacity ${
                            isPlaceholderData ? "opacity-60" : ""
                        }`}
                    >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-elevated/50 px-5 py-3.5 font-mono text-xs">
                            <span className="font-semibold text-ink">
                                DEPARTURE BOARD · LIVE ROUTES
                            </span>
                            <span className="inline-flex items-center gap-1.5 text-signal">
                                <span className="led-dot h-1.5 w-1.5 rounded-full bg-signal" />
                                UPDATED LIVE
                            </span>
                        </div>

                        <div className="divide-y divide-line">
                            {urls.map((u, idx) => (
                                <div
                                    key={u.id}
                                    className="flex flex-col justify-between gap-4 px-5 py-4 transition hover:bg-elevated/50 xl:flex-row xl:items-center"
                                >
                                    <div className="flex min-w-0 items-start gap-3 sm:items-center">
                                        <span className="shrink-0 rounded border border-line bg-canvas px-2 py-1 font-mono text-[11px] font-medium text-amberled">
                                            {formatRouteCode(firstShown + idx)}
                                        </span>
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <a
                                                    href={u.shortUrl}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="truncate font-mono text-sm font-semibold text-ink transition hover:text-signal hover:underline"
                                                >
                                                    {stripScheme(u.shortUrl)}
                                                </a>
                                                {u.isCustom && (
                                                    <span className="rounded border border-amberled-line bg-amberled-dim px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-amberled">
                                                        Custom
                                                    </span>
                                                )}
                                            </div>
                                            <p
                                                className="mt-0.5 max-w-lg truncate font-mono text-xs text-muted"
                                                title={u.fullUrl}
                                            >
                                                {u.fullUrl}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-3 xl:shrink-0 xl:justify-end">
                                        <div className="flex items-center gap-3 font-mono text-xs">
                                            <span className="inline-flex items-center gap-1 tabular-nums text-ink">
                                                <Icon name="trending" className="h-3.5 w-3.5 text-signal" />
                                                {u.clicks} {u.clicks === 1 ? "hit" : "hits"}
                                            </span>
                                            <span className="hidden text-muted sm:inline">
                                                {formatDate(u.createdAt)}
                                            </span>
                                            <span className="rounded border border-signal-line bg-signal-dim px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-signal">
                                                Live
                                            </span>
                                        </div>

                                        {confirmId === u.id ? (
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="font-mono text-[11px] text-danger">
                                                    Delete route?
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => deleteMutation.mutate(u.id)}
                                                    disabled={deleteMutation.isPending}
                                                    className="rounded-lg bg-danger px-2.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-white transition hover:opacity-90 disabled:opacity-60"
                                                >
                                                    {deleteMutation.isPending ? "Deleting..." : "Confirm"}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setConfirmId(null)}
                                                    disabled={deleteMutation.isPending}
                                                    className="rounded-lg border border-line bg-elevated px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-muted hover:text-ink"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-2">
                                                <CopyButton text={u.shortUrl} size="sm" />
                                                <Link
                                                    to="/analytics/$id"
                                                    params={{ id: u.id }}
                                                    className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-elevated px-2.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink transition hover:border-amberled hover:text-amberled"
                                                >
                                                    <Icon name="chart" className="h-3 w-3" />
                                                    Telemetry
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setDeleteError("");
                                                        setConfirmId(u.id);
                                                    }}
                                                    aria-label="Delete link"
                                                    className="grid h-[30px] w-[30px] place-items-center rounded-lg border border-line bg-elevated text-muted transition hover:border-danger-line hover:bg-danger-dim hover:text-danger"
                                                >
                                                    <Icon name="trash" className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-muted">
                        <p>
                            SHOWING {firstShown}-{firstShown + urls.length - 1} OF {stats.totalLinks}
                        </p>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => goToPage(page - 1)}
                                disabled={page <= 1}
                                className="inline-flex items-center gap-1 rounded-lg border border-line bg-panel px-3 py-1.5 font-medium uppercase tracking-wider text-ink transition hover:border-signal hover:text-signal disabled:opacity-40"
                            >
                                <Icon name="arrow-left" className="h-3.5 w-3.5" />
                                Prev
                            </button>
                            <span className="rounded-lg border border-line bg-panel px-3 py-1.5 text-amberled">
                                {page} / {totalPages}
                            </span>
                            <button
                                type="button"
                                onClick={() => goToPage(page + 1)}
                                disabled={page >= totalPages}
                                className="inline-flex items-center gap-1 rounded-lg border border-line bg-panel px-3 py-1.5 font-medium uppercase tracking-wider text-ink transition hover:border-signal hover:text-signal disabled:opacity-40"
                            >
                                Next
                                <Icon name="arrow-right" className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
