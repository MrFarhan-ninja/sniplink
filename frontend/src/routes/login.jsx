// updated by alpha: login screen restyled with the new auth panel layout and clearer alerts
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

    const [form, setForm] = useState({ email: "", password: "" });
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState("");
    const [needsVerification, setNeedsVerification] = useState(false);
    const [resendMsg, setResendMsg] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [resending, setResending] = useState(false);

    // Already logged in? Skip the form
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
        if (!/^\S+@\S+\.\S+$/.test(form.email)) found.email = "Enter a valid email";
        if (!form.password) found.password = "Enter your password";
        if (Object.keys(found).length) return setErrors(found);

        setSubmitting(true);
        try {
            await login(form.email.trim(), form.password);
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
            await resendVerification(form.email.trim());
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
            subtitle="Log in to see your links and clicks."
            footer={
                <>
                    New here?{" "}
                    <Link to="/register" className="font-semibold text-brand-700 hover:underline">
                        Create an account
                    </Link>
                </>
            }
        >
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <FormField
                    label="Email"
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={handleChange}
                    error={errors.email}
                />
                <FormField
                    label="Password"
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    value={form.password}
                    onChange={handleChange}
                    error={errors.password}
                />

                <div className="-mt-1 text-right">
                    <Link to="/forgot-password" className="text-xs font-medium text-brand-700 hover:underline">
                        Forgot password?
                    </Link>
                </div>

                {serverError && (
                    <div role="alert" className="space-y-2 rounded-xl bg-rose-50 px-3.5 py-3 text-sm text-rose-700">
                        <p className="flex items-start gap-2">
                            <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                            {serverError}
                        </p>
                        {needsVerification && (
                            <button
                                type="button"
                                onClick={handleResend}
                                disabled={resending}
                                className="font-medium text-brand-700 underline disabled:opacity-60"
                            >
                                {resending ? "Sending..." : "Resend verification email"}
                            </button>
                        )}
                    </div>
                )}

                {resendMsg && (
                    <p role="status" className="rounded-xl bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700">
                        {resendMsg}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-105 active:scale-[0.99] disabled:opacity-60"
                >
                    {submitting ? "Logging in..." : "Log in"}
                </button>
            </form>
        </AuthCard>
    );
}
