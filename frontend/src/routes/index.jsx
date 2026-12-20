import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useAuth } from "../context/AuthContext";
import api, { getErrorMessage } from "../api/axios";
import { createShortUrl, updateAlias } from "../api/urls";
import CopyButton from "../components/CopyButton";



export const Route = createFileRoute("/")({
    component: Home,
});

// Shown in front of the alias input, e.g. "localhost:3000/"
const SHORT_HOST = import.meta.env.VITE_API_URL
? new URL(import.meta.env.VITE_API_URL).host : window.location.host
const ALIAS_REGEX = /^[a-zA-Z0-9_-]{3,30}$/;

// People often paste "google.com" without the scheme. The backend needs it, so add it.
const normalizeUrl = (value) => {
    const v = value.trim();
    return /^[a-z][a-z0-9+.-]*:/i.test(v) ? v : `https://${v}`;
};

const formatExpiry = (iso) =>
    new Date(iso).toLocaleString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });

// "in 2 days", "in 5 hours", "in under an hour"
const timeLeft = (iso) => {
    const hours = (new Date(iso) - Date.now()) / 36e5;
    if (hours >= 47) return `in ${Math.round(hours / 24)} days`;
    if (hours >= 24) return "in 1 day";
    if (hours >= 1.5) return `in ${Math.round(hours)} hours`;
    return hours > 0 ? "in under an hour" : "soon";
};

function Home() {
    const { user } = useAuth();
    const queryClient = useQueryClient();
    // Step 1: create the short link
    const [fullUrl, setFullUrl] = useState("");
    const [urlError, setUrlError] = useState("");
    const [serverError, setServerError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [result, setResult] = useState(null);

    // Step 2: customize it afterwards
    const [editing, setEditing] = useState(false);
    const [alias, setAlias] = useState("");
    const [aliasError, setAliasError] = useState("");
    const [saving, setSaving] = useState(false);
    const [renamed, setRenamed] = useState(false);

    const closeEditor = () => {
        setEditing(false);
        setAlias("");
        setAliasError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setServerError("");
        setUrlError("");

        if (!fullUrl.trim()) return setUrlError("Paste a link to shorten");
        try {
            new URL(normalizeUrl(fullUrl));
        } catch {
            return setUrlError("That doesn't look like a valid link");
        }

        setSubmitting(true);
        try {
            // The backend treats an expired login as a guest and saves the link without an owner.
            // A quick /me call lets axios refresh the session first, so the link lands in the account.
            if (user) await api.get("/api/auth/me").catch(() => {});

            const res = await createShortUrl(normalizeUrl(fullUrl));
            setResult(res.data.url);
            queryClient.invalidateQueries({ queryKey: ["my-urls"] });
            setRenamed(false);
            closeEditor();
            setFullUrl("");
        } catch (err) {
            setResult(null);
            setServerError(getErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    const handleSaveAlias = async (e) => {
        e.preventDefault();
        setAliasError("");

        const value = alias.trim();
        if (!ALIAS_REGEX.test(value)) {
            return setAliasError("3 to 30 characters: letters, numbers, - or _");
        }

        setSaving(true);
        try {
            // Same reason as above: make sure the session is fresh so ownership is correct
            await api.get("/api/auth/me").catch(() => {});
            const res = await updateAlias(result.id, value);
            setResult(res.data.url);
            queryClient.invalidateQueries({ queryKey: ["my-urls"] });
            setRenamed(true);
            closeEditor();
        } catch (err) {
            setAliasError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto px-4 pt-16 pb-20">
            <div className="text-center">
                <h1 className="text-4xl font-bold text-slate-900">Shorten your links</h1>
                <p className="mt-3 text-slate-500">
                    Paste a long link, get a short one you can share anywhere.
                </p>
            </div>

            <form
                onSubmit={handleSubmit}
                noValidate
                className="mt-8 bg-white border border-slate-200 rounded-xl shadow-sm p-5"
            >
                <label htmlFor="fullUrl" className="block text-sm font-medium text-slate-700">
                    Your long link
                </label>
                <div className="mt-1 flex flex-col sm:flex-row gap-3">
                    <input
                        id="fullUrl"
                        value={fullUrl}
                        onChange={(e) => {
                            setFullUrl(e.target.value);
                            setUrlError("");
                        }}
                        placeholder="https://example.com/a/very/long/link"
                        aria-invalid={!!urlError}
                        className={`flex-1 rounded-md border px-3 py-2.5 text-sm outline-none focus:ring-2 ${
                            urlError
                                ? "border-red-400 focus:ring-red-200"
                                : "border-slate-300 focus:border-blue-500 focus:ring-blue-100"
                        }`}
                    />
                    <button
                        type="submit"
                        disabled={submitting}
                        className="rounded-md bg-blue-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                    >
                        {submitting ? "Shortening..." : "Shorten"}
                    </button>
                </div>
                {urlError && <p className="mt-1 text-xs text-red-600">{urlError}</p>}
                {serverError && (
                    <p role="alert" className="mt-3 text-sm text-red-600 bg-red-50 rounded-md px-3 py-2">
                        {serverError}
                    </p>
                )}
            </form>

            {result && (
                <div role="status" className="mt-6 bg-white border border-green-200 rounded-xl p-5">
                    <p className="text-sm font-medium text-green-700">
                        {renamed ? "Alias updated" : "Your short link is ready"}
                    </p>

                    <div className="mt-2 flex items-center gap-3">
                        <a
                            href={result.shortUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="flex-1 truncate text-lg font-semibold text-blue-600 hover:underline"
                        >
                            {result.shortUrl}
                        </a>
                        <CopyButton text={result.shortUrl} />
                    </div>
                    <p className="mt-2 text-xs text-slate-400 truncate">Points to {result.fullUrl}</p>

                    <div className="mt-4 border-t border-slate-100 pt-4">
                        {/* {!user ? (
                            <p className="text-sm text-slate-500">
                                Want a custom name and click counts?{" "}
                                <Link to="/register" className="text-blue-600 hover:underline">
                                    Create a free account
                                </Link>{" "}
                                or{" "}
                                <Link to="/login" className="text-blue-600 hover:underline">
                                    log in
                                </Link>{" "}
                                before shortening, so your links are saved.
                            </p> */}


                            {!user ? (
    <div className="space-y-2">
        {result.expiresAt && (
            <p className="text-sm text-amber-800 bg-amber-50 rounded-md px-3 py-2">
                This link expires <strong>{timeLeft(result.expiresAt)}</strong>, on{" "}
                {formatExpiry(result.expiresAt)}. After that it stops working.
            </p>
        )}
        <p className="text-sm text-slate-500">
            Want links that never expire, a custom name and click counts?{" "}
            <Link to="/register" className="text-blue-600 hover:underline">
                Create a free account
            </Link>{" "}
            or{" "}
            <Link to="/login" className="text-blue-600 hover:underline">
                log in
            </Link>{" "}
            before shortening.
        </p>
    </div>



                        ) : editing ? (
                            <form onSubmit={handleSaveAlias} noValidate className="space-y-3">
                                <label htmlFor="alias" className="block text-sm font-medium text-slate-700">
                                    Custom alias
                                </label>
                                <div className="flex">
                                    <span className="inline-flex items-center rounded-l-md border border-r-0 border-slate-300 bg-slate-50 px-3 text-sm text-slate-500">
                                        {SHORT_HOST}/
                                    </span>
                                    <input
                                        id="alias"
                                        autoFocus
                                        value={alias}
                                        onChange={(e) => {
                                            setAlias(e.target.value);
                                            setAliasError("");
                                        }}
                                        placeholder="my-link"
                                        aria-invalid={!!aliasError}
                                        className={`w-full rounded-r-md border px-3 py-2 text-sm outline-none focus:ring-2 ${
                                            aliasError
                                                ? "border-red-400 focus:ring-red-200"
                                                : "border-slate-300 focus:border-blue-500 focus:ring-blue-100"
                                        }`}
                                    />
                                </div>
                                {aliasError && <p className="text-xs text-red-600">{aliasError}</p>}
                                <p className="text-xs text-amber-700 bg-amber-50 rounded-md px-3 py-2">
                                    The link above will stop working once you save. Share the new one.
                                </p>
                                <div className="flex gap-2">
                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                                    >
                                        {saving ? "Saving..." : "Save alias"}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={closeEditor}
                                        className="rounded-md px-4 py-2 text-sm text-slate-600 hover:bg-slate-100"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setEditing(true)}
                                className="text-sm font-medium text-blue-600 hover:underline"
                            >
                                Customize this link
                            </button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}