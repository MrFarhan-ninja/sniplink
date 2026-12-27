// updated by alpha: reset-password screen restyled with password rules and a success card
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
                subtitle="You can now log in with your new password. Taking you to the login page..."
                footer={
                    <Link to="/login" className="font-semibold text-brand-700 hover:underline">
                        Log in now
                    </Link>
                }
            >
                <div className="flex items-start gap-3 rounded-xl bg-emerald-50 p-3.5 text-sm text-emerald-800 ring-1 ring-emerald-100">
                    <Icon name="shield" className="mt-0.5 h-4 w-4 shrink-0" />
                    <p>For your safety, you were logged out everywhere else.</p>
                </div>
            </AuthCard>
        );
    }

    return (
        <AuthCard title="Set a new password" subtitle="Choose a password you haven't used before.">
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <FormField
                    label="New password"
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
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
                    value={form.confirm}
                    onChange={handleChange}
                    error={errors.confirm}
                />

                {serverError && (
                    <div role="alert" className="space-y-1 rounded-xl bg-rose-50 px-3.5 py-3 text-sm text-rose-700">
                        <p className="flex items-start gap-2">
                            <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                            {serverError}
                        </p>
                        <Link to="/forgot-password" className="font-medium text-brand-700 underline">
                            Request a new link
                        </Link>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-105 active:scale-[0.99] disabled:opacity-60"
                >
                    {submitting ? "Saving..." : "Update password"}
                </button>
            </form>
        </AuthCard>
    );
}
