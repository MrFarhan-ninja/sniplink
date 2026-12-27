import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { forgotPassword } from "../api/auth";
import { getErrorMessage } from "../api/axios";
import AuthCard from "../components/AuthCard";
import FormField from "../components/Formfield";
import Icon from "../components/Icon";

export const Route = createFileRoute("/forgot-password")({
    component: ForgotPassword,
});

function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [sent, setSent] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter a valid email");

        setSubmitting(true);
        try {
            await forgotPassword(email.trim());
            setSent(true);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    if (sent) {
        return (
            <AuthCard
                title="Check your email"
                subtitle="If an account exists for that email, we sent a reset link. It expires in 15 minutes."
                footer={
                    <Link to="/login" className="font-semibold text-signal hover:underline">
                        Back to log in
                    </Link>
                }
            >
                <div className="flex items-start gap-3 rounded-lg border border-signal-line bg-signal-dim p-3.5 text-sm text-signal">
                    <Icon name="shield" className="mt-0.5 h-4 w-4 shrink-0" />
                    <p>
                        This message is identical whether or not the email is registered, so nobody can
                        probe which accounts exist.
                    </p>
                </div>
            </AuthCard>
        );
    }

    return (
        <AuthCard
            title="Forgot your password?"
            subtitle="Enter your email and we'll dispatch a reset link."
            footer={
                <Link to="/login" className="font-semibold text-signal hover:underline">
                    Back to log in
                </Link>
            }
        >
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <FormField
                    label="Email"
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="operator@domain.com"
                    value={email}
                    onChange={(e) => {
                        setEmail(e.target.value);
                        setError("");
                    }}
                    error={error}
                />
                <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-signal py-2.5 font-mono text-sm font-semibold uppercase tracking-wider text-signal-ink transition hover:bg-signal-hover active:scale-[0.99] disabled:opacity-60"
                >
                    {submitting ? "Sending..." : "Send reset link"}
                </button>
            </form>
        </AuthCard>
    );
}
