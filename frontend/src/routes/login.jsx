import { useState } from "react";
import { createFileRoute, Link, Navigate, useNavigate } from "@tanstack/react-router";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../api/axios";
import { resendVerification } from "../api/auth";
import AuthCard from "../components/AuthCard";
import FormField from "../components/Formfield";

export const Route = createFileRoute("/login")({
    component: Login,
});

function Login() {
    const { user, loading, login } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({ email: "", password: "" });
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState("");
    const [needsVerification, setNeedsVerification] = useState(false);
    const [resendMsg, setResendMsg] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [resending, setResending] = useState(false);

    // Already logged in? Skip the form
    if (!loading && user) return <Navigate to="/" />;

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
            navigate({ to: "/" }); // becomes /dashboard once that page exists
        } catch (err) {
            // Backend sends 403 when the password is right but the email isn't verified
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
                    <Link to="/register" className="text-blue-600 hover:underline">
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

                <div className="text-right -mt-2">
                    <Link to="/forgot-password" className="text-xs text-blue-600 hover:underline">
                        Forgot password?
                    </Link>
                </div>

                {serverError && (
                    <div role="alert" className="text-sm text-red-600 bg-red-50 rounded-md px-3 py-2 space-y-2">
                        <p>{serverError}</p>
                        {needsVerification && (
                            <button
                                type="button"
                                onClick={handleResend}
                                disabled={resending}
                                className="text-blue-700 underline disabled:opacity-60"
                            >
                                {resending ? "Sending..." : "Resend verification email"}
                            </button>
                        )}
                    </div>
                )}

                {resendMsg && (
                    <p role="status" className="text-sm text-green-700 bg-green-50 rounded-md px-3 py-2">
                        {resendMsg}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-md bg-blue-600 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                >
                    {submitting ? "Logging in..." : "Log in"}
                </button>
            </form>
        </AuthCard>
    );
}