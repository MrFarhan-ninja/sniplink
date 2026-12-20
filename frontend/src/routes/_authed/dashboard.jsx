

import { useState } from "react";
import { keepPreviousData, useQuery,useMutation,useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { getMyUrls,deleteUrl } from "../../api/urls";
import { getErrorMessage } from "../../api/axios";
import CopyButton from "../../components/CopyButton";

const PAGE_SIZE = 10;

export const Route = createFileRoute("/_authed/dashboard")({
    // Anything that isn't a positive whole number becomes page 1
    validateSearch: (search) => {
        const page = Math.floor(Number(search.page));
        return { page: Number.isFinite(page) && page > 0 ? page : 1 };
    },
    component: Dashboard,
});

const formatDate = (iso) =>
    new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

const stripScheme = (url) => url.replace(/^https?:\/\//, "");

function Dashboard() {
    const { page } = Route.useSearch();
    const navigate = Route.useNavigate();

    const queryClient = useQueryClient();
const [confirmId, setConfirmId] = useState(null); // which row is asking "are you sure?"
const [deleteError, setDeleteError] = useState("");

    const { data, isPending, isError, error, refetch, isFetching, isPlaceholderData } = useQuery({
        // Each page is cached separately, and creating or renaming a link invalidates all of them
        queryKey: ["my-urls", page],
        queryFn: async () => (await getMyUrls({ page, limit: PAGE_SIZE })).data,
        placeholderData: keepPreviousData, // keep showing the old page while the next one loads
        refetchOnWindowFocus: "always",
    });

    const goToPage = (p) => {

        setConfirmId(null)

         navigate({ search: { page: p } });
    }
    const urls = data?.urls ?? [];
    const stats = data?.stats;
    const totalPages = data?.pagination.totalPages ?? 1;
    const firstShown = (page - 1) * PAGE_SIZE + 1;

    const deleteMutation = useMutation({
    mutationFn: (id) => deleteUrl(id),
    onSuccess: () => {
        setConfirmId(null);
        setDeleteError("");
        // Deleted the only link on this page? Step back one page, or we'd land on an empty one
        if (urls.length === 1 && page > 1) goToPage(page - 1);
    },
    onError: (err) => {
        setConfirmId(null);
        setDeleteError(getErrorMessage(err));
    },
    // Success or failure, reload from the server so the table and totals are true
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["my-urls"] }),
});

    return (
        <div className="max-w-5xl mx-auto px-4 py-10">
            <div className="flex items-center justify-between gap-4">
                <h1 className="text-2xl font-bold text-slate-900">Your links</h1>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => refetch()}
                        disabled={isFetching}
                        className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                    >
                        {isFetching ? "Refreshing..." : "Refresh"}
                    </button>
                    <Link
                        to="/"
                        className="rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
                    >
                        New link
                    </Link>
                </div>
            </div>

            {isPending && (
                <div className="mt-6 space-y-3" aria-busy="true">
                    {[0, 1, 2].map((i) => (
                        <div key={i} className="h-14 rounded-lg bg-slate-200 animate-pulse" />
                    ))}
                </div>
            )}

            {isError && (
                <div role="alert" className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                    {getErrorMessage(error)}{" "}
                    <button onClick={() => refetch()} className="underline">
                        Try again
                    </button>
                </div>
            )}

            {deleteError && (
    <div role="alert" className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
        {deleteError}
    </div>
)}

            {/* No links at all */}
            {stats && stats.totalLinks === 0 && (
                <div className="mt-10 text-center bg-white border border-slate-200 rounded-xl py-14">
                    <p className="text-slate-600">You haven't created any links yet.</p>
                    <Link to="/" className="mt-3 inline-block text-blue-600 hover:underline">
                        Shorten your first link
                    </Link>
                </div>
            )}

            {/* Page number is past the end, for example from an old bookmark */}
            {stats && stats.totalLinks > 0 && urls.length === 0 && (
                <div className="mt-10 text-center bg-white border border-slate-200 rounded-xl py-14">
                    <p className="text-slate-600">There are no links on this page.</p>
                    <button onClick={() => goToPage(1)} className="mt-3 text-blue-600 hover:underline">
                        Go to page 1
                    </button>
                </div>
            )}

            {stats && urls.length > 0 && (
                <>
                    <div className="mt-6 grid grid-cols-2 gap-4 sm:max-w-md">
                        <div className="bg-white border border-slate-200 rounded-xl p-4">
                            <p className="text-sm text-slate-500">Total links</p>
                            <p className="text-2xl font-bold text-slate-900">{stats.totalLinks}</p>
                        </div>
                        <div className="bg-white border border-slate-200 rounded-xl p-4">
                            <p className="text-sm text-slate-500">Total clicks</p>
                            <p className="text-2xl font-bold text-slate-900">{stats.totalClicks}</p>
                        </div>
                    </div>

                    <div
                        className={`mt-6 bg-white border border-slate-200 rounded-xl overflow-x-auto transition-opacity ${
                            isPlaceholderData ? "opacity-60" : ""
                        }`}
                    >
                        <table className="w-full text-sm">
                            <thead className="bg-slate-50 text-left text-slate-500">
                                <tr>
                                    <th className="px-4 py-3 font-medium">Short link</th>
                                    <th className="px-4 py-3 font-medium">Original link</th>
                                    <th className="px-4 py-3 font-medium text-right">Clicks</th>
                                    <th className="px-4 py-3 font-medium">Created</th>
                                    <th className="px-4 py-3" />
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {urls.map((u) => (
                                    <tr key={u.id}>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <a
                                                href={u.shortUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="font-medium text-blue-600 hover:underline"
                                            >
                                                {stripScheme(u.shortUrl)}
                                            </a>
                                            {u.isCustom && (
                                                <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-500">
                                                    custom
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 max-w-xs">
                                            <span className="block truncate text-slate-500" title={u.fullUrl}>
                                                {u.fullUrl}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-right font-semibold text-slate-800">
                                            {u.clicks}
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap text-slate-500">
                                            {formatDate(u.createdAt)}
                                        </td>
                                        {/* <td className="px-4 py-3 text-right">
                                            <CopyButton text={u.shortUrl} />
                                        </td> */}


                                            <td className="px-4 py-3 text-right whitespace-nowrap">
    {confirmId === u.id ? (
        <span className="inline-flex items-center gap-2">
            <span className="text-xs text-slate-500">Delete for good?</span>
            <button
                onClick={() => deleteMutation.mutate(u.id)}
                disabled={deleteMutation.isPending}
                className="rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
            >
                {deleteMutation.isPending ? "Deleting..." : "Yes, delete"}
            </button>
            <button
                onClick={() => setConfirmId(null)}
                disabled={deleteMutation.isPending}
                className="rounded-md px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100"
            >
                Cancel
            </button>
        </span>
    ) : (
        <span className="inline-flex items-center gap-2">
            <CopyButton text={u.shortUrl} />
            <button
                onClick={() => {
                    setDeleteError("");
                    setConfirmId(u.id);
                }}
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50"
            >
                Delete
            </button>
        </span>
    )}
</td>





























                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-4 text-sm text-slate-500">
                        <p>
                            Showing {firstShown}-{firstShown + urls.length - 1} of {stats.totalLinks}
                        </p>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => goToPage(page - 1)}
                                disabled={page <= 1}
                                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                            >
                                Previous
                            </button>
                            <span>
                                Page {page} of {totalPages}
                            </span>
                            <button
                                onClick={() => goToPage(page + 1)}
                                disabled={page >= totalPages}
                                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
