import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { resetPassword } from "../api/auth";
import { getErrorMessage } from "../api/axios";
import AuthCard from "../components/AuthCard";
import FormField from "../components/Formfield";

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
            // The backend just ended every session. Tell AuthContext (it listens
            // for this event) so the navbar stops showing a logged-in user.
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
                    <Link to="/login" className="text-blue-600 hover:underline">
                        Log in now
                    </Link>
                }
            >
                <p className="text-sm text-slate-600">
                    For your safety, you were logged out everywhere.
                </p>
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
                    <div role="alert" className="text-sm text-red-600 bg-red-50 rounded-md px-3 py-2 space-y-1">
                        <p>{serverError}</p>
                        <Link to="/forgot-password" className="text-blue-700 underline">
                            Request a new link
                        </Link>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-md bg-blue-600 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                >
                    {submitting ? "Saving..." : "Update password"}
                </button>
            </form>
        </AuthCard>
    );
}