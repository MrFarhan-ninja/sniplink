import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useAuth } from "../context/AuthContext";
import api, { getErrorMessage } from "../api/axios";
import { createShortUrl } from "../api/urls";
import CopyButton from "../components/CopyButton";

export const Route = createFileRoute("/")({
    component: Home,
});

// Shown in front of the alias input, e.g. "localhost:3000/"
const SHORT_HOST = new URL(import.meta.env.VITE_API_URL).host;
const ALIAS_REGEX = /^[a-zA-Z0-9_-]{3,30}$/;

// People often paste "google.com" without the scheme. The backend needs it, so add it.
const normalizeUrl = (value) => {
    const v = value.trim();
    return /^[a-z][a-z0-9+.-]*:/i.test(v) ? v : `https://${v}`;
};

function Home() {
    const { user } = useAuth();

    const [fullUrl, setFullUrl] = useState("");
    const [alias, setAlias] = useState("");
    const [showAlias, setShowAlias] = useState(false);
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [result, setResult] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setServerError("");
        setResult(null);

        const found = {};
        if (!fullUrl.trim()) {
            found.fullUrl = "Paste a link to shorten";
        } else {
            try {
                new URL(normalizeUrl(fullUrl));
            } catch {
                found.fullUrl = "That doesn't look like a valid link";
            }
        }
        if (showAlias && alias && !ALIAS_REGEX.test(alias)) {
            found.alias = "3 to 30 characters: letters, numbers, - or _";
        }
        if (Object.keys(found).length) return setErrors(found);
        setErrors({});

        setSubmitting(true);
        try {
            // The backend treats an expired login as a guest and saves the link without an owner.
            // A quick /me call first lets axios refresh the session, so the link lands in the account.
            if (user) await api.get("/api/auth/me").catch(() => {});

            const res = await createShortUrl(normalizeUrl(fullUrl), showAlias ? alias.trim() : "");
            setResult(res.data.url);
            setFullUrl("");
            setAlias("");
        } catch (err) {
            setServerError(getErrorMessage(err));
        } finally {
            setSubmitting(false);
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
                className="mt-8 bg-white border border-slate-200 rounded-xl shadow-sm p-5 space-y-4"
            >
                <div>
                    <label htmlFor="fullUrl" className="block text-sm font-medium text-slate-700">
                        Your long link
                    </label>
                    <input
                        id="fullUrl"
                        value={fullUrl}
                        onChange={(e) => {
                            setFullUrl(e.target.value);
                            setErrors((er) => ({ ...er, fullUrl: undefined }));
                        }}
                        placeholder="https://example.com/a/very/long/link"
                        aria-invalid={!!errors.fullUrl}
                        className={`mt-1 w-full rounded-md border px-3 py-2.5 text-sm outline-none focus:ring-2 ${
                            errors.fullUrl
                                ? "border-red-400 focus:ring-red-200"
                                : "border-slate-300 focus:border-blue-500 focus:ring-blue-100"
                        }`}
                    />
                    {errors.fullUrl && <p className="mt-1 text-xs text-red-600">{errors.fullUrl}</p>}
                </div>

                {showAlias ? (
                    <div>
                        <label htmlFor="alias" className="block text-sm font-medium text-slate-700">
                            Custom alias <span className="text-slate-400 font-normal">(optional)</span>
                        </label>
                        <div className="mt-1 flex">
                            <span className="inline-flex items-center rounded-l-md border border-r-0 border-slate-300 bg-slate-50 px-3 text-sm text-slate-500">
                                {SHORT_HOST}/
                            </span>
                            <input
                                id="alias"
                                value={alias}
                                onChange={(e) => {
                                    setAlias(e.target.value);
                                    setErrors((er) => ({ ...er, alias: undefined }));
                                }}
                                placeholder="my-link"
                                aria-invalid={!!errors.alias}
                                className={`w-full rounded-r-md border px-3 py-2.5 text-sm outline-none focus:ring-2 ${
                                    errors.alias
                                        ? "border-red-400 focus:ring-red-200"
                                        : "border-slate-300 focus:border-blue-500 focus:ring-blue-100"
                                }`}
                            />
                        </div>
                        {errors.alias && <p className="mt-1 text-xs text-red-600">{errors.alias}</p>}
                    </div>
                ) : (
                    <button
                        type="button"
                        onClick={() => setShowAlias(true)}
                        className="text-sm text-blue-600 hover:underline"
                    >
                        + Use a custom alias
                    </button>
                )}

                {serverError && (
                    <p role="alert" className="text-sm text-red-600 bg-red-50 rounded-md px-3 py-2">
                        {serverError}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-md bg-blue-600 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                >
                    {submitting ? "Shortening..." : "Shorten link"}
                </button>
            </form>

            {result && (
                <div role="status" className="mt-6 bg-white border border-green-200 rounded-xl p-5">
                    <p className="text-sm font-medium text-green-700">Your short link is ready</p>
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

                    {!user && (
                        <p className="mt-3 text-sm text-slate-500 border-t border-slate-100 pt-3">
                            Want to see how many people click it?{" "}
                            <Link to="/register" className="text-blue-600 hover:underline">
                                Create a free account
                            </Link>{" "}
                            or{" "}
                            <Link to="/login" className="text-blue-600 hover:underline">
                                log in
                            </Link>{" "}
                            before shortening, so links are saved to your dashboard.
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}