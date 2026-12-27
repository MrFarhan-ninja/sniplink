// updated by alpha: dashboard rebuilt with stat cards, richer table rows and toast feedback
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

function StatCard({ label, value, icon, accent = "slate" }) {
    const tones = {
        slate: "bg-slate-900 text-white",
        brand: "bg-brand-50 text-brand-600 ring-1 ring-brand-100",
        emerald: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100",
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
            toast.push({ title: "Link deleted", variant: "success" });
        },
        onError: (err) => {
            setConfirmId(null);
            setDeleteError(getErrorMessage(err));
            toast.push({ title: "Could not delete link", description: getErrorMessage(err), variant: "error" });
        },
        onSettled: () => queryClient.invalidateQueries({ queryKey: ["my-urls"] }),
    });

    return (
        <div>
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">Workspace</p>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Your links</h1>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => refetch()}
                        disabled={isFetching}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
                    >
                        <Icon name="refresh" className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
                        {isFetching ? "Refreshing" : "Refresh"}
                    </button>
                    <Link
                        to="/"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
                    >
                        <Icon name="scissors" className="h-4 w-4" />
                        New link
                    </Link>
                </div>
            </div>

            {isPending && (
                <div className="mt-6 space-y-3" aria-busy="true">
                    <div className="grid gap-4 sm:grid-cols-3">
                        {[0, 1, 2].map((i) => (
                            <div key={i} className="skeleton h-24 rounded-2xl" />
                        ))}
                    </div>
                    {[0, 1, 2, 3].map((i) => (
                        <div key={i} className="skeleton h-16 rounded-xl" />
                    ))}
                </div>
            )}

            {isError && (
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

            {deleteError && (
                <div role="alert" className="mt-6 flex items-start gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
                    <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                    {deleteError}
                </div>
            )}

            {stats && stats.totalLinks === 0 && (
                <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
                    <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                        <Icon name="link" className="h-6 w-6" />
                    </span>
                    <p className="mt-4 text-lg font-semibold text-slate-900">No links yet</p>
                    <p className="mt-1 text-sm text-slate-500">Shorten your first link and it will show up here.</p>
                    <Link
                        to="/"
                        className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
                    >
                        <Icon name="scissors" className="h-4 w-4" />
                        Shorten a link
                    </Link>
                </div>
            )}

            {stats && stats.totalLinks > 0 && urls.length === 0 && (
                <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
                    <p className="text-slate-600">There are no links on this page.</p>
                    <button onClick={() => goToPage(1)} className="mt-3 font-medium text-brand-700 hover:underline">
                        Go to page 1
                    </button>
                </div>
            )}

            {stats && urls.length > 0 && (
                <>
                    <div className="mt-6 grid gap-4 sm:grid-cols-3">
                        <StatCard label="Total links" value={stats.totalLinks} icon="link" accent="brand" />
                        <StatCard label="Total clicks" value={stats.totalClicks} icon="trending" accent="emerald" />
                        <StatCard label="This page" value={`${urls.length} / ${totalPages}`} icon="chart" accent="slate" />
                    </div>

                    <div
                        className={`mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white transition-opacity ${
                            isPlaceholderData ? "opacity-60" : ""
                        }`}
                    >
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-slate-50/80 text-left text-xs uppercase tracking-wide text-slate-500">
                                    <tr>
                                        <th className="px-4 py-3 font-semibold">Short link</th>
                                        <th className="px-4 py-3 font-semibold">Original</th>
                                        <th className="px-4 py-3 text-right font-semibold">Clicks</th>
                                        <th className="hidden px-4 py-3 font-semibold md:table-cell">Created</th>
                                        <th className="px-4 py-3" />
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {urls.map((u) => (
                                        <tr key={u.id} className="transition hover:bg-slate-50/60">
                                            <td className="px-4 py-3.5">
                                                <div className="flex items-center gap-2">
                                                    <a
                                                        href={u.shortUrl}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="truncate font-semibold text-brand-700 hover:underline"
                                                    >
                                                        {stripScheme(u.shortUrl)}
                                                    </a>
                                                    {u.isCustom && (
                                                        <span className="rounded bg-brand-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand-700 ring-1 ring-brand-100">
                                                            custom
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="max-w-[16rem] px-4 py-3.5">
                                                <span className="block truncate text-slate-500" title={u.fullUrl}>
                                                    {u.fullUrl}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3.5 text-right">
                                                <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">
                                                    <Icon name="trending" className="h-3 w-3" />
                                                    {u.clicks}
                                                </span>
                                            </td>
                                            <td className="hidden px-4 py-3.5 whitespace-nowrap text-slate-500 md:table-cell">
                                                {formatDate(u.createdAt)}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                {confirmId === u.id ? (
                                                    <span className="flex flex-wrap items-center justify-end gap-2">
                                                        <span className="text-xs font-medium text-slate-500">
                                                            Delete for good?
                                                        </span>
                                                        <button
                                                            onClick={() => deleteMutation.mutate(u.id)}
                                                            disabled={deleteMutation.isPending}
                                                            className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
                                                        >
                                                            {deleteMutation.isPending ? "Deleting..." : "Yes, delete"}
                                                        </button>
                                                        <button
                                                            onClick={() => setConfirmId(null)}
                                                            disabled={deleteMutation.isPending}
                                                            className="rounded-lg px-3 py-1.5 text-xs text-slate-600 transition hover:bg-slate-100"
                                                        >
                                                            Cancel
                                                        </button>
                                                    </span>
                                                ) : (
                                                    <span className="flex items-center justify-end gap-2">
                                                        <CopyButton text={u.shortUrl} size="sm" />
                                                        <Link
                                                            to="/analytics/$id"
                                                            params={{ id: u.id }}
                                                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                                                        >
                                                            <Icon name="chart" className="h-3.5 w-3.5" />
                                                            Analytics
                                                        </Link>
                                                        <button
                                                            onClick={() => {
                                                                setDeleteError("");
                                                                setConfirmId(u.id);
                                                            }}
                                                            aria-label="Delete link"
                                                            className="rounded-lg border border-slate-300 p-1.5 text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                                                        >
                                                            <Icon name="trash" className="h-3.5 w-3.5" />
                                                        </button>
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
                        <p>
                            Showing {firstShown}-{firstShown + urls.length - 1} of {stats.totalLinks}
                        </p>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => goToPage(page - 1)}
                                disabled={page <= 1}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
                            >
                                <Icon name="arrow-left" className="h-3.5 w-3.5" />
                                Previous
                            </button>
                            <span className="rounded-lg bg-white px-2 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200">
                                Page {page} of {totalPages}
                            </span>
                            <button
                                onClick={() => goToPage(page + 1)}
                                disabled={page >= totalPages}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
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
