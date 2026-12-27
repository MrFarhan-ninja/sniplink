// updated by alpha: forgot-password screen restyled for the new auth panel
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
                    <Link to="/login" className="font-semibold text-brand-700 hover:underline">
                        Back to log in
                    </Link>
                }
            >
                <div className="flex items-start gap-3 rounded-xl bg-brand-50 p-3.5 text-sm text-brand-900 ring-1 ring-brand-100">
                    <Icon name="shield" className="mt-0.5 h-4 w-4 shrink-0" />
                    <p>
                        The message is the same whether or not the email is registered, so nobody can use
                        this form to find out who has an account.
                    </p>
                </div>
            </AuthCard>
        );
    }

    return (
        <AuthCard
            title="Forgot your password?"
            subtitle="Enter your email and we'll send you a reset link."
            footer={
                <Link to="/login" className="font-semibold text-brand-700 hover:underline">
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
                    className="w-full rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-105 active:scale-[0.99] disabled:opacity-60"
                >
                    {submitting ? "Sending..." : "Send reset link"}
                </button>
            </form>
        </AuthCard>
    );
}
