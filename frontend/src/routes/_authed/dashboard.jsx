import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { getMyUrls } from "../../api/urls";
import { getErrorMessage } from "../../api/axios";
import CopyButton from "../../components/CopyButton";

export const Route = createFileRoute("/_authed/dashboard")({
    component: Dashboard,
});

const formatDate = (iso) =>
    new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

const stripScheme = (url) => url.replace(/^https?:\/\//, "");

function Dashboard() {
    const { data: urls, isPending, isError, error, refetch, isFetching } = useQuery({
        queryKey: ["my-urls"],
        queryFn: async () => (await getMyUrls()).data.urls,
        //refetchInterval: 10_000,        // check for new clicks every 10 seconds
         refetchOnWindowFocus: "always"
    });

    const totalClicks = urls?.reduce((sum, u) => sum + u.clicks, 0) ?? 0;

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

            {urls && urls.length === 0 && (
                <div className="mt-10 text-center bg-white border border-slate-200 rounded-xl py-14">
                    <p className="text-slate-600">You haven't created any links yet.</p>
                    <Link to="/" className="mt-3 inline-block text-blue-600 hover:underline">
                        Shorten your first link
                    </Link>
                </div>
            )}

            {urls && urls.length > 0 && (
                <>
                    <div className="mt-6 grid grid-cols-2 gap-4 sm:max-w-md">
                        <div className="bg-white border border-slate-200 rounded-xl p-4">
                            <p className="text-sm text-slate-500">Total links</p>
                            <p className="text-2xl font-bold text-slate-900">{urls.length}</p>
                        </div>
                        <div className="bg-white border border-slate-200 rounded-xl p-4">
                            <p className="text-sm text-slate-500">Total clicks</p>
                            <p className="text-2xl font-bold text-slate-900">{totalClicks}</p>
                        </div>
                    </div>

                    <div className="mt-6 bg-white border border-slate-200 rounded-xl overflow-x-auto">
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
                                        <td className="px-4 py-3 text-right">
                                            <CopyButton text={u.shortUrl} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </div>
    );
}