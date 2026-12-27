import { useState } from "react";
import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../api/axios";
import { resendVerification } from "../api/auth";
import AuthCard from "../components/AuthCard";
import FormField from "../components/Formfield";
import Icon from "../components/Icon";

export const Route = createFileRoute("/login")({
    component: Login,
});

function Login() {
    const { user, loading, login } = useAuth();

    const [form, setForm] = useState({ identifier: "", password: "" });
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState("");
    const [needsVerification, setNeedsVerification] = useState(false);
    const [resendMsg, setResendMsg] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [resending, setResending] = useState(false);

    if (!loading && user) return <Navigate to="/dashboard" />;

    const handleChange = (e) => {
        setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
        setErrors((er) => ({ ...er, [e.target.name]: undefined }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setServerError("");
        setNeedsVerification(false);
        setResendMsg("");

        const found = {};
        if (!form.identifier.trim()) found.identifier = "Enter your email or username";
        if (!form.password) found.password = "Enter your password";
        if (Object.keys(found).length) return setErrors(found);

        setSubmitting(true);
        try {
            await login(form.identifier.trim(), form.password);
        } catch (err) {
            if (err.response?.status === 403) setNeedsVerification(true);
            setServerError(getErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    const handleResend = async () => {
        setResending(true);
        setResendMsg("");
        try {
            await resendVerification(form.identifier.trim());
            setResendMsg("Verification email sent. Check your inbox.");
        } catch (err) {
            setResendMsg(getErrorMessage(err));
        } finally {
            setResending(false);
        }
    };

    return (
        <AuthCard
            title="Welcome back"
            subtitle="Log in with your email or username to manage your links."
            footer={
                <>
                    New here?{" "}
                    <Link to="/register" className="font-semibold text-signal hover:underline">
                        Create an account
                    </Link>
                </>
            }
        >
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <FormField
                    label="Email or username"
                    id="identifier"
                    name="identifier"
                    type="text"
                    autoComplete="username"
                    placeholder="farhan or operator@domain.com"
                    value={form.identifier}
                    onChange={handleChange}
                    error={errors.identifier}
                />
                <FormField
                    label="Password"
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={form.password}
                    onChange={handleChange}
                    error={errors.password}
                />

                <div className="-mt-1 text-right">
                    <Link
                        to="/forgot-password"
                        className="font-mono text-xs text-amberled hover:underline"
                    >
                        Forgot password?
                    </Link>
                </div>

                {serverError && (
                    <div
                        role="alert"
                        className="space-y-2 rounded-lg border border-danger-line bg-danger-dim px-3.5 py-3 text-sm text-danger"
                    >
                        <p className="flex items-start gap-2">
                            <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                            <span>{serverError}</span>
                        </p>
                        {needsVerification && (
                            <button
                                type="button"
                                onClick={handleResend}
                                disabled={resending}
                                className="font-mono text-xs font-semibold text-amberled underline disabled:opacity-60"
                            >
                                {resending ? "Sending..." : "Resend verification email"}
                            </button>
                        )}
                    </div>
                )}

                {resendMsg && (
                    <p
                        role="status"
                        className="rounded-lg border border-signal-line bg-signal-dim px-3.5 py-2.5 text-sm text-signal"
                    >
                        {resendMsg}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-signal py-2.5 font-mono text-sm font-semibold uppercase tracking-wider text-signal-ink transition hover:bg-signal-hover active:scale-[0.99] disabled:opacity-60"
                >
                    {submitting ? "Authenticating..." : "Log in"}
                </button>
            </form>
        </AuthCard>
    );
}
