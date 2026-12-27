import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useAuth } from "../context/AuthContext";
import api, { getErrorMessage } from "../api/axios";
import { createShortUrl, updateAlias } from "../api/urls";
import CopyButton from "../components/CopyButton";
import Icon from "../components/Icon";
import QrCode from "../components/QrCode";
import { useToast } from "../components/Toast";

export const Route = createFileRoute("/")({
    component: Home,
});

const SHORT_HOST = import.meta.env.VITE_API_URL
    ? new URL(import.meta.env.VITE_API_URL).host
    : window.location.host;
const ALIAS_REGEX = /^[a-zA-Z0-9_-]{3,30}$/;

const normalizeUrl = (value) => {
    const v = value.trim();
    return /^[a-z][a-z0-9+.-]*:/i.test(v) ? v : `https://${v}`;
};

const stripScheme = (url) => url.replace(/^https?:\/\//, "");

const formatExpiry = (iso) =>
    new Date(iso).toLocaleString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });

const timeLeft = (iso) => {
    const hours = (new Date(iso) - Date.now()) / 36e5;
    if (hours >= 47) return `in ${Math.round(hours / 24)} days`;
    if (hours >= 24) return "in 1 day";
    if (hours >= 1.5) return `in ${Math.round(hours)} hours`;
    return hours > 0 ? "in under an hour" : "soon";
};

const FEATURES = [
    {
        code: "F-01",
        icon: "zap",
        title: "Instant short links",
        body: "Paste a long URL and get a compact link you can share anywhere, with a downloadable QR matrix attached.",
    },
    {
        code: "F-02",
        icon: "chart",
        title: "Click telemetry",
        body: "Per-link click trends, referrers, devices, browsers, and OS breakdowns over 7, 30, or 90 days.",
    },
    {
        code: "F-03",
        icon: "shield",
        title: "Guest & persistent routes",
        body: "Shorten without an account on expiring guest links, or sign in to keep links alive and set custom aliases.",
    },
];

function Home() {
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const toast = useToast();
    const pulseRef = useRef(0);

    // Step 1: create short link
    const [fullUrl, setFullUrl] = useState("");
    const [quickAlias, setQuickAlias] = useState("");
    const [urlError, setUrlError] = useState("");
    const [serverError, setServerError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [result, setResult] = useState(null);
    const [pulseKey, setPulseKey] = useState(0);

    // Step 2: customize alias after creation
    const [editing, setEditing] = useState(false);
    const [alias, setAlias] = useState("");
    const [aliasError, setAliasError] = useState("");
    const [saving, setSaving] = useState(false);
    const [renamed, setRenamed] = useState(false);

    const triggerPulse = () => {
        pulseRef.current += 1;
        setPulseKey(pulseRef.current);
    };

    const closeEditor = () => {
        setEditing(false);
        setAlias("");
        setAliasError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setServerError("");
        setUrlError("");
        setAliasError("");

        if (!fullUrl.trim()) return setUrlError("Paste a destination URL to shorten");
        const normalized = normalizeUrl(fullUrl);
        try {
            new URL(normalized);
        } catch {
            return setUrlError("That doesn't look like a valid URL");
        }

        const desiredAlias = user ? quickAlias.trim() : "";
        if (desiredAlias && !ALIAS_REGEX.test(desiredAlias)) {
            return setUrlError("Alias must be 3-30 characters: letters, numbers, - or _");
        }

        setSubmitting(true);
        try {
            if (user) await api.get("/api/auth/me").catch(() => {});

            const res = await createShortUrl(normalized);
            let finalUrl = res.data.url;
            let didRename = false;

            if (desiredAlias) {
                try {
                    const renamedRes = await updateAlias(finalUrl.id, desiredAlias);
                    finalUrl = renamedRes.data.url;
                    didRename = true;
                } catch (aliasErr) {
                    setEditing(true);
                    setAlias(desiredAlias);
                    setAliasError(getErrorMessage(aliasErr));
                    toast.push({
                        title: "LINK CREATED · ALIAS SKIPPED",
                        description: getErrorMessage(aliasErr),
                        variant: "info",
                    });
                }
            } else {
                closeEditor();
            }

            setResult(finalUrl);
            setRenamed(didRename);
            setFullUrl("");
            setQuickAlias("");
            triggerPulse();
            queryClient.invalidateQueries({ queryKey: ["my-urls"] });
            if (!desiredAlias || didRename) {
                toast.push({
                    title: didRename ? "CUSTOM ROUTE DISPATCHED" : "ROUTE DISPATCHED",
                    description: finalUrl.shortUrl,
                    variant: "success",
                });
            }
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
            triggerPulse();
            toast.push({
                title: "ALIAS UPDATED",
                description: res.data.url?.shortUrl,
                variant: "success",
            });
        } catch (err) {
            setAliasError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    const savingsPct = result
        ? Math.max(
              0,
              Math.round((1 - result.shortUrl.length / Math.max(result.fullUrl.length, 1)) * 100)
          )
        : 68;

    return (
        <div className="relative overflow-hidden">
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[36rem]">
                <div className="bg-terminal-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_72%)]" />
                <div className="absolute -top-32 left-1/2 h-80 w-[38rem] -translate-x-1/2 rounded-full bg-signal/10 blur-3xl" />
            </div>

            <div className="relative mx-auto flex max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-10">
                {/* Command Terminal Section */}
                <section className="animate-fade-up rounded-xl border border-line bg-panel p-6 shadow-card sm:p-8">
                    <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                        <div className="flex flex-col gap-2">
                            <div className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-wider text-amberled">
                                <span>Express Route Generator</span>
                                <span>·</span>
                                <span>Instant URL Shortener</span>
                            </div>
                            <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-5xl">
                                Route any URL at{" "}
                                <span className="text-signal">lightning speed.</span>
                            </h1>
                            <p className="max-w-2xl text-sm text-muted">
                                Paste a long link to generate a clean short URL with a QR code.{" "}
                                {user
                                    ? "Saved to your account with custom alias support and click telemetry."
                                    : "No account needed for guest links, or sign in for permanent routes and analytics."}
                            </p>
                        </div>

                        {user ? (
                            <Link
                                to="/dashboard"
                                className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg border border-line bg-elevated px-3.5 py-2 font-mono text-xs font-medium uppercase tracking-wider text-ink transition hover:border-signal hover:text-signal md:self-auto"
                            >
                                Open Telemetry
                                <Icon name="arrow-right" className="h-3.5 w-3.5" />
                            </Link>
                        ) : (
                            <Link
                                to="/register"
                                className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg border border-line bg-elevated px-3.5 py-2 font-mono text-xs font-medium uppercase tracking-wider text-ink transition hover:border-signal hover:text-signal md:self-auto"
                            >
                                Create Account
                                <Icon name="arrow-right" className="h-3.5 w-3.5" />
                            </Link>
                        )}
                    </div>

                    {/* Split-Flap Style Input Bar */}
                    <form
                        onSubmit={handleSubmit}
                        noValidate
                        className="mt-6 grid grid-cols-1 gap-3 lg:grid-cols-12"
                    >
                        <div
                            className={`flex items-center gap-3 rounded-lg border bg-canvas px-4 py-3 transition focus-within:ring-2 ${
                                user ? "lg:col-span-6" : "lg:col-span-9"
                            } ${
                                urlError
                                    ? "border-danger focus-within:border-danger focus-within:ring-danger/25"
                                    : "border-line focus-within:border-signal focus-within:ring-signal/25"
                            }`}
                        >
                            <span className="shrink-0 font-mono text-xs font-semibold text-signal">
                                DEST://
                            </span>
                            <label htmlFor="fullUrl" className="sr-only">
                                Destination URL
                            </label>
                            <input
                                id="fullUrl"
                                type="url"
                                value={fullUrl}
                                onChange={(e) => {
                                    setFullUrl(e.target.value);
                                    setUrlError("");
                                }}
                                placeholder="https://example.com/a/very/long/link"
                                aria-invalid={!!urlError}
                                aria-describedby={urlError ? "fullUrl-error" : undefined}
                                className="w-full min-w-0 border-0 bg-transparent p-0 font-mono text-sm text-ink placeholder:text-muted/60 focus:ring-0 focus:outline-none"
                            />
                        </div>

                        {user && (
                            <div className="flex items-center gap-1.5 rounded-lg border border-line bg-canvas px-4 py-3 transition focus-within:border-amberled focus-within:ring-2 focus-within:ring-amberled/25 lg:col-span-3">
                                <span className="shrink-0 font-mono text-xs font-semibold text-amberled">
                                    /
                                </span>
                                <label htmlFor="quickAlias" className="sr-only">
                                    Optional custom alias
                                </label>
                                <input
                                    id="quickAlias"
                                    type="text"
                                    value={quickAlias}
                                    onChange={(e) => {
                                        setQuickAlias(e.target.value);
                                        setUrlError("");
                                    }}
                                    placeholder="optional-alias"
                                    className="w-full min-w-0 border-0 bg-transparent p-0 font-mono text-sm text-ink placeholder:text-muted/60 focus:ring-0 focus:outline-none"
                                />
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={submitting}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-signal px-5 py-3 font-mono text-sm font-semibold uppercase tracking-wider text-signal-ink transition hover:bg-signal-hover active:scale-[0.99] disabled:opacity-60 lg:col-span-3"
                        >
                            {submitting ? (
                                <>
                                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-signal-ink/40 border-t-signal-ink" />
                                    <span>Routing...</span>
                                </>
                            ) : (
                                <>
                                    <span>Dispatch</span>
                                    <Icon name="zap" className="h-4 w-4 shrink-0" />
                                </>
                            )}
                        </button>
                    </form>

                    {urlError && (
                        <p
                            id="fullUrl-error"
                            className="mt-2.5 font-mono text-xs font-medium text-danger"
                        >
                            {urlError}
                        </p>
                    )}

                    {serverError && (
                        <div
                            role="alert"
                            className="mt-3 flex items-start gap-2 rounded-lg border border-danger-line bg-danger-dim px-3.5 py-2.5 text-sm text-danger"
                        >
                            <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                            <span>{serverError}</span>
                        </div>
                    )}

                    {/* 4-Station Packet-Routing Track */}
                    <div className="mt-6 flex flex-col gap-5 rounded-lg border border-line bg-canvas p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                            <span className="text-muted">
                                LIVE PACKET TRACK · HIGH-SPEED ROUTING
                            </span>
                            <div className="flex items-center gap-4">
                                <span className="font-semibold text-signal">
                                    {result ? `-${savingsPct}% PAYLOAD` : "READY FOR DISPATCH"}
                                </span>
                                <button
                                    type="button"
                                    onClick={triggerPulse}
                                    className="inline-flex items-center gap-1 text-amberled hover:underline"
                                >
                                    <Icon name="replay" className="h-3.5 w-3.5" />
                                    RE-ROUTE
                                </button>
                            </div>
                        </div>

                        <div className="relative py-1">
                            <div className="relative h-1 w-full overflow-hidden rounded-full bg-line">
                                <div
                                    key={pulseKey}
                                    className="animate-train h-full w-1/4 rounded-full bg-signal"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 font-mono text-xs sm:grid-cols-2 lg:grid-cols-4">
                            <div className="flex flex-col gap-1 rounded-lg border border-line bg-panel p-3">
                                <span className="text-muted">01 · INPUT</span>
                                <span
                                    className="truncate text-ink"
                                    title={result?.fullUrl || fullUrl || "Awaiting URL"}
                                >
                                    {result ? stripScheme(result.fullUrl) : fullUrl || "Awaiting destination URL..."}
                                </span>
                            </div>
                            <div className="flex flex-col gap-1 rounded-lg border border-line bg-panel p-3">
                                <span className="text-muted">02 · HASH</span>
                                <span className="truncate text-amberled">
                                    {result?.isCustom || renamed ? "Custom Alias" : "Base62 Route Key"}
                                </span>
                            </div>
                            <div className="flex flex-col gap-1 rounded-lg border border-line bg-panel p-3">
                                <span className="text-muted">03 · EDGE</span>
                                <span className="truncate text-signal">
                                    {user ? "Persistent · Analytics" : "Guest · Expiring"}
                                </span>
                            </div>
                            <div className="flex items-center justify-between gap-2 rounded-lg border border-signal-line bg-signal-dim p-3">
                                <div className="min-w-0">
                                    <span className="block text-signal">04 · LIVE</span>
                                    <span
                                        className="block truncate font-semibold text-ink"
                                        title={result?.shortUrl || `${SHORT_HOST}/short-code`}
                                    >
                                        {result ? stripScheme(result.shortUrl) : `${SHORT_HOST}/---`}
                                    </span>
                                </div>
                                {result && <CopyButton text={result.shortUrl} size="sm" />}
                            </div>
                        </div>
                    </div>

                    {/* Result Details (QR Code + Expiry / Alias Customization) */}
                    {result && (
                        <div
                            role="status"
                            className="animate-pop mt-5 space-y-4 rounded-xl border border-signal-line bg-elevated/40 p-5"
                        >
                            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                <div className="min-w-0">
                                    <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-signal">
                                        {renamed ? "Alias Updated · Route Active" : "Short Route Ready"}
                                    </p>
                                    <a
                                        href={result.shortUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="mt-1 block truncate font-mono text-base font-semibold text-ink hover:text-signal hover:underline"
                                    >
                                        {result.shortUrl}
                                    </a>
                                    <p className="mt-0.5 truncate font-mono text-xs text-muted">
                                        → {result.fullUrl}
                                    </p>
                                </div>
                                <div className="flex shrink-0 items-center gap-2">
                                    <CopyButton text={result.shortUrl} />
                                    <a
                                        href={result.shortUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label="Open short link in a new tab"
                                        className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-panel text-ink transition hover:border-signal hover:text-signal"
                                    >
                                        <Icon name="arrow-up-right" className="h-4 w-4" />
                                    </a>
                                </div>
                            </div>

                            <QrCode url={result.shortUrl} />

                            <div className="border-t border-line pt-4">
                                {!user ? (
                                    <div className="space-y-3">
                                        {result.expiresAt && (
                                            <p className="flex items-start gap-2 rounded-lg border border-amberled-line bg-amberled-dim px-3.5 py-2.5 text-sm text-amberled">
                                                <Icon name="clock" className="mt-0.5 h-4 w-4 shrink-0" />
                                                <span>
                                                    Expires <strong>{timeLeft(result.expiresAt)}</strong> (
                                                    {formatExpiry(result.expiresAt)}).
                                                </span>
                                            </p>
                                        )}
                                        <p className="text-sm text-muted">
                                            Want permanent routes, custom aliases, and click telemetry?{" "}
                                            <Link
                                                to="/register"
                                                className="font-semibold text-signal hover:underline"
                                            >
                                                Create a free account
                                            </Link>{" "}
                                            or{" "}
                                            <Link
                                                to="/login"
                                                className="font-semibold text-signal hover:underline"
                                            >
                                                log in
                                            </Link>
                                            .
                                        </p>
                                    </div>
                                ) : editing ? (
                                    <form onSubmit={handleSaveAlias} noValidate className="space-y-3">
                                        <label
                                            htmlFor="alias"
                                            className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-muted"
                                        >
                                            Custom alias
                                        </label>
                                        <div className="flex overflow-hidden rounded-lg border border-line bg-canvas focus-within:border-amberled focus-within:ring-2 focus-within:ring-amberled/25">
                                            <span className="inline-flex items-center border-r border-line bg-elevated px-3 font-mono text-xs text-amberled">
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
                                                placeholder="my-route"
                                                aria-invalid={!!aliasError}
                                                className="w-full border-0 bg-transparent px-3 py-2 font-mono text-sm text-ink placeholder:text-muted/60 focus:ring-0 focus:outline-none"
                                            />
                                        </div>
                                        {aliasError && (
                                            <p className="font-mono text-xs font-medium text-danger">
                                                {aliasError}
                                            </p>
                                        )}
                                        <p className="flex items-start gap-2 rounded-lg border border-amberled-line bg-amberled-dim px-3 py-2 font-mono text-xs text-amberled">
                                            <Icon name="alert" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                                            The previous short link stops working once you save a new alias.
                                        </p>
                                        <div className="flex flex-wrap gap-2">
                                            <button
                                                type="submit"
                                                disabled={saving}
                                                className="rounded-lg bg-signal px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-signal-ink transition hover:bg-signal-hover disabled:opacity-60"
                                            >
                                                {saving ? "Saving..." : "Save alias"}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={closeEditor}
                                                className="rounded-lg border border-line bg-elevated px-4 py-2 font-mono text-xs uppercase tracking-wider text-muted transition hover:text-ink"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </form>
                                ) : (
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setEditing(true)}
                                            className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-amberled hover:underline"
                                        >
                                            <Icon name="edit" className="h-3.5 w-3.5" />
                                            Customize alias
                                        </button>
                                        <Link
                                            to="/dashboard"
                                            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-muted hover:text-signal"
                                        >
                                            View on departure board
                                            <Icon name="arrow-right" className="h-3.5 w-3.5" />
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </section>

                {/* Feature Cards */}
                <section className="grid gap-4 sm:grid-cols-3">
                    {FEATURES.map((f) => (
                        <div
                            key={f.code}
                            className="rounded-xl border border-line bg-panel p-5 shadow-card transition hover:border-signal-line"
                        >
                            <div className="flex items-center justify-between">
                                <span className="grid h-9 w-9 place-items-center rounded-lg border border-signal-line bg-signal-dim text-signal">
                                    <Icon name={f.icon} className="h-4 w-4" />
                                </span>
                                <span className="rounded border border-line bg-canvas px-2 py-0.5 font-mono text-[10px] text-amberled">
                                    {f.code}
                                </span>
                            </div>
                            <h2 className="mt-4 text-base font-bold text-ink">{f.title}</h2>
                            <p className="mt-1.5 text-sm leading-relaxed text-muted">{f.body}</p>
                        </div>
                    ))}
                </section>
            </div>
        </div>
    );
}
