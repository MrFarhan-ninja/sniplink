// updated by alpha: home page rebuilt with a hero, gradient CTA panel and refined result card
import QrCode from "../components/QrCode";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useAuth } from "../context/AuthContext";
import api, { getErrorMessage } from "../api/axios";
import { createShortUrl, updateAlias } from "../api/urls";
import CopyButton from "../components/CopyButton";
import Icon from "../components/Icon";
import { useToast } from "../components/Toast";

export const Route = createFileRoute("/")({
    component: Home,
});

// Shown in front of the alias input, e.g. "localhost:3000/"
const SHORT_HOST = import.meta.env.VITE_API_URL
    ? new URL(import.meta.env.VITE_API_URL).host
    : window.location.host;
const ALIAS_REGEX = /^[a-zA-Z0-9_-]{3,30}$/;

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

const FEATURES = [
    {
        icon: "zap",
        title: "Instant short links",
        body: "Paste a long URL and get a clean link you can share anywhere, with a QR code attached.",
    },
    {
        icon: "chart",
        title: "Click analytics",
        body: "Per-link trends, referrers, devices and browsers over the last 7, 30 or 90 days.",
    },
    {
        icon: "shield",
        title: "Expiring guest links",
        body: "Shorten without an account, or sign up to keep links alive and rename them later.",
    },
];

function Home() {
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const toast = useToast();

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
            await api.get("/api/auth/me").catch(() => {});
            const res = await updateAlias(result.id, value);
            setResult(res.data.url);
            queryClient.invalidateQueries({ queryKey: ["my-urls"] });
            setRenamed(true);
            closeEditor();
            toast.push({ title: "Alias updated", description: res.data.url?.shortUrl, variant: "success" });
        } catch (err) {
            setAliasError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <div>
            {/* updated by alpha: full-width hero with subtle grid and brand glow */}
            <section className="relative overflow-hidden">
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
                    <div className="bg-grid absolute inset-0 opacity-[0.35] [mask-image:radial-gradient(ellipse_at_top,black,transparent_72%)]" />
                    <div className="absolute -top-32 left-1/2 h-80 w-[36rem] -translate-x-1/2 rounded-full bg-brand-200/50 blur-3xl" />
                    <div className="absolute -top-10 right-6 h-56 w-56 rounded-full bg-amber-100/70 blur-3xl" />
                </div>

                <div className="mx-auto max-w-3xl px-4 pb-10 pt-14 text-center sm:pt-20">
                    <span className="animate-fade-up inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-white/80 px-3 py-1 text-xs font-medium text-brand-700 shadow-sm backdrop-blur">
                        <Icon name="sparkle" className="h-3.5 w-3.5" />
                        Short links with QR codes and analytics
                    </span>

                    <h1 className="animate-fade-up mt-5 text-balance text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl">
                        Long links, made
                        <span className="text-gradient-brand"> refreshingly short</span>
                    </h1>
                    <p className="animate-fade-up mx-auto mt-4 max-w-xl text-balance text-base leading-relaxed text-slate-600">
                        Paste any URL and SnipLink returns a compact link with a QR code. Sign in to keep
                        your links, rename them, and watch the clicks arrive.
                    </p>

                    <form
                        onSubmit={handleSubmit}
                        noValidate
                        className="animate-fade-up mx-auto mt-9 rounded-2xl border border-slate-200/80 bg-white/90 p-2.5 shadow-card backdrop-blur"
                    >
                        <div className="flex flex-col gap-2 sm:flex-row">
                            <div className="relative flex-1">
                                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                                    <Icon name="link" className="h-4 w-4" />
                                </span>
                                <label htmlFor="fullUrl" className="sr-only">
                                    Your long link
                                </label>
                                <input
                                    id="fullUrl"
                                    value={fullUrl}
                                    onChange={(e) => {
                                        setFullUrl(e.target.value);
                                        setUrlError("");
                                    }}
                                    placeholder="https://example.com/a/very/long/link"
                                    aria-invalid={!!urlError}
                                    aria-describedby={urlError ? "fullUrl-error" : undefined}
                                    className={`w-full rounded-xl border bg-white py-3 pl-10 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-4 ${
                                        urlError
                                            ? "border-rose-400 focus:border-rose-500 focus:ring-rose-100"
                                            : "border-slate-200 focus:border-brand-500 focus:ring-brand-100"
                                    }`}
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:brightness-105 active:scale-[0.99] disabled:opacity-60"
                            >
                                {submitting ? (
                                    <>
                                        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                                        Shortening...
                                    </>
                                ) : (
                                    <>
                                        Shorten
                                        <Icon name="arrow-right" className="h-4 w-4" />
                                    </>
                                )}
                            </button>
                        </div>

                        {urlError && (
                            <p id="fullUrl-error" className="px-2 pt-2 text-left text-xs font-medium text-rose-600">
                                {urlError}
                            </p>
                        )}
                        {serverError && (
                            <p
                                role="alert"
                                className="mt-2 flex items-start gap-2 rounded-xl bg-rose-50 px-3 py-2 text-left text-sm text-rose-700"
                            >
                                <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                                {serverError}
                            </p>
                        )}
                        <p className="px-2 pt-2 text-left text-xs text-slate-400">
                            {user
                                ? "Saved to your account, never expires."
                                : "No account needed. Guest links expire after a short while."}
                        </p>
                    </form>
                </div>
            </section>

            <div className="mx-auto max-w-3xl px-4 pb-20">
                {result && (
                    <div
                        role="status"
                        className="animate-pop overflow-hidden rounded-2xl border border-emerald-200/70 bg-white shadow-card"
                    >
                        <div className="flex items-center gap-2 border-b border-emerald-100 bg-emerald-50/70 px-5 py-2.5">
                            <span className="grid h-5 w-5 place-items-center rounded-full bg-emerald-600 text-white">
                                <Icon name="check" className="h-3 w-3" strokeWidth={3} />
                            </span>
                            <p className="text-sm font-semibold text-emerald-800">
                                {renamed ? "Alias updated" : "Your short link is ready"}
                            </p>
                        </div>

                        <div className="p-5">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                                <a
                                    href={result.shortUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex-1 truncate rounded-lg bg-slate-50 px-3.5 py-2.5 text-base font-semibold text-brand-700 ring-1 ring-slate-200 transition hover:bg-white hover:ring-brand-200"
                                >
                                    {result.shortUrl}
                                </a>
                                <div className="flex items-center gap-2">
                                    <CopyButton text={result.shortUrl} />
                                    <a
                                        href={result.shortUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label="Open short link in a new tab"
                                        className="grid h-9 w-9 place-items-center rounded-lg border border-slate-300 text-slate-600 transition hover:bg-slate-50"
                                    >
                                        <Icon name="arrow-up-right" className="h-4 w-4" />
                                    </a>
                                </div>
                            </div>

                            <p className="mt-2 truncate text-xs text-slate-400">Points to {result.fullUrl}</p>

                            <div className="mt-4">
                                <QrCode url={result.shortUrl} />
                            </div>

                            <div className="mt-5 border-t border-slate-100 pt-4">
                                {!user ? (
                                    <div className="space-y-2.5">
                                        {result.expiresAt && (
                                            <p className="flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">
                                                <Icon name="clock" className="mt-0.5 h-4 w-4 shrink-0" />
                                                <span>
                                                    Expires <strong>{timeLeft(result.expiresAt)}</strong>, on{" "}
                                                    {formatExpiry(result.expiresAt)}. After that it stops working.
                                                </span>
                                            </p>
                                        )}
                                        <p className="text-sm text-slate-500">
                                            Want links that never expire, a custom name and click counts?{" "}
                                            <Link to="/register" className="font-medium text-brand-700 hover:underline">
                                                Create a free account
                                            </Link>{" "}
                                            or{" "}
                                            <Link to="/login" className="font-medium text-brand-700 hover:underline">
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
                                        <div className="flex overflow-hidden rounded-lg border border-slate-300 focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-100">
                                            <span className="inline-flex items-center border-r border-slate-200 bg-slate-50 px-3 text-sm text-slate-500">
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
                                                className="w-full border-0 px-3 py-2 text-sm outline-none"
                                            />
                                        </div>
                                        {aliasError && <p className="text-xs font-medium text-rose-600">{aliasError}</p>}
                                        <p className="flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                                            <Icon name="alert" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                                            The link above will stop working once you save. Share the new one.
                                        </p>
                                        <div className="flex gap-2">
                                            <button
                                                type="submit"
                                                disabled={saving}
                                                className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
                                            >
                                                {saving ? "Saving..." : "Save alias"}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={closeEditor}
                                                className="rounded-lg px-4 py-2 text-sm text-slate-600 transition hover:bg-slate-100"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </form>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => setEditing(true)}
                                        className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:underline"
                                    >
                                        <Icon name="sparkle" className="h-4 w-4" />
                                        Customize this link
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* updated by alpha: feature strip gives the hero a purposeful finish */}
            <section className="border-t border-slate-200/80 bg-white">
                <div className="mx-auto grid max-w-5xl gap-4 px-4 py-12 sm:grid-cols-3">
                    {FEATURES.map((f) => (
                        <div
                            key={f.title}
                            className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5 transition hover:border-brand-200 hover:bg-white"
                        >
                            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                                <Icon name={f.icon} className="h-4.5 w-4.5" />
                            </span>
                            <h2 className="mt-3 text-sm font-semibold text-slate-900">{f.title}</h2>
                            <p className="mt-1 text-sm leading-relaxed text-slate-600">{f.body}</p>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
