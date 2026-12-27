import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { resetPassword } from "../api/auth";
import { getErrorMessage } from "../api/axios";
import AuthCard from "../components/AuthCard";
import FormField from "../components/Formfield";
import Icon from "../components/Icon";

export const Route = createFileRoute("/reset-password/$token")({
    component: ResetPassword,
});

function ResetPassword() {
    const { token } = Route.useParams();
    const navigate = useNavigate();

    const [form, setForm] = useState({ password: "", confirm: "" });
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [done, setDone] = useState(false);

    const handleChange = (e) => {
        setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
        setErrors((er) => ({ ...er, [e.target.name]: undefined }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setServerError("");

        const found = {};
        if (form.password.length < 8) found.password = "At least 8 characters";
        if (form.confirm !== form.password) found.confirm = "Passwords don't match";
        if (Object.keys(found).length) return setErrors(found);

        setSubmitting(true);
        try {
            await resetPassword(token, form.password);
            window.dispatchEvent(new Event("auth:expired"));
            setDone(true);
            setTimeout(() => navigate({ to: "/login" }), 2500);
        } catch (err) {
            setServerError(getErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    if (done) {
        return (
            <AuthCard
                title="Password updated"
                subtitle="You can now log in with your new password. Redirecting to login..."
                footer={
                    <Link to="/login" className="font-semibold text-signal hover:underline">
                        Log in now
                    </Link>
                }
            >
                <div className="flex items-start gap-3 rounded-lg border border-signal-line bg-signal-dim p-3.5 text-sm text-signal">
                    <Icon name="shield" className="mt-0.5 h-4 w-4 shrink-0" />
                    <p>For security, all other active sessions were signed out.</p>
                </div>
            </AuthCard>
        );
    }

    return (
        <AuthCard title="Set a new password" subtitle="Choose a strong password you haven't used before.">
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <FormField
                    label="New password"
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="••••••••"
                    hint="At least 8 characters"
                    value={form.password}
                    onChange={handleChange}
                    error={errors.password}
                />
                <FormField
                    label="Confirm new password"
                    id="confirm"
                    name="confirm"
                    type="password"
                    autoComplete="new-password"
                    placeholder="••••••••"
                    value={form.confirm}
                    onChange={handleChange}
                    error={errors.confirm}
                />

                {serverError && (
                    <div
                        role="alert"
                        className="space-y-1.5 rounded-lg border border-danger-line bg-danger-dim px-3.5 py-3 text-sm text-danger"
                    >
                        <p className="flex items-start gap-2">
                            <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                            <span>{serverError}</span>
                        </p>
                        <Link
                            to="/forgot-password"
                            className="font-mono text-xs font-semibold text-amberled underline"
                        >
                            Request a new link
                        </Link>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-signal py-2.5 font-mono text-sm font-semibold uppercase tracking-wider text-signal-ink transition hover:bg-signal-hover active:scale-[0.99] disabled:opacity-60"
                >
                    {submitting ? "Saving..." : "Update password"}
                </button>
            </form>
        </AuthCard>
    );
}
