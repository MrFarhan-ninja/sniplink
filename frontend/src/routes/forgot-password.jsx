import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { forgotPassword } from "../api/auth";
import { getErrorMessage } from "../api/axios";
import AuthCard from "../components/AuthCard";
import FormField from "../components/Formfield";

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
                    <Link to="/login" className="text-blue-600 hover:underline">
                        Back to log in
                    </Link>
                }
            >
                <p className="text-sm text-slate-600">
                    The message is the same whether or not the email is registered, so nobody can use
                    this form to find out who has an account.
                </p>
            </AuthCard>
        );
    }

    return (
        <AuthCard
            title="Forgot your password?"
            subtitle="Enter your email and we'll send you a reset link."
            footer={
                <Link to="/login" className="text-blue-600 hover:underline">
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
                    className="w-full rounded-md bg-blue-600 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                >
                    {submitting ? "Sending..." : "Send reset link"}
                </button>
            </form>
        </AuthCard>
    );
}