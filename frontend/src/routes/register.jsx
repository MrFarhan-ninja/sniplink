import { useState } from "react";
import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../api/axios";
import AuthCard from "../components/AuthCard";
import FormField from "../components/Formfield";
import Icon from "../components/Icon";

export const Route = createFileRoute("/register")({
    component: Register,
});

const validate = ({ userName, email, password }) => {
    const errors = {};
    if (userName.trim().length < 3) errors.userName = "At least 3 characters";
    if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = "Enter a valid email";
    if (password.length < 8) errors.password = "At least 8 characters";
    return errors;
};

function Register() {
    const { user, loading, register } = useAuth();
    const [form, setForm] = useState({ userName: "", email: "", password: "" });
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [done, setDone] = useState(false);

    if (!loading && user) return <Navigate to="/" />;

    const handleChange = (e) => {
        setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
        setErrors((er) => ({ ...er, [e.target.name]: undefined }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setServerError("");

        const found = validate(form);
        if (Object.keys(found).length) return setErrors(found);

        setSubmitting(true);
        try {
            await register(form.userName.trim(), form.email.trim(), form.password);
            setDone(true);
        } catch (err) {
            setServerError(getErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    if (done) {
        return (
            <AuthCard
                title="Check your email"
                subtitle={`We sent a verification link to ${form.email}. It expires in 30 minutes.`}
                footer={
                    <Link to="/login" className="font-semibold text-signal hover:underline">
                        Go to log in
                    </Link>
                }
            >
                <div className="flex items-start gap-3 rounded-lg border border-signal-line bg-signal-dim p-3.5 text-sm text-signal">
                    <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2.6} />
                    <p>
                        Click the verification link in your inbox, then log in. Check spam if it hasn't
                        arrived yet, or resend from the login screen.
                    </p>
                </div>
            </AuthCard>
        );
    }

    return (
        <AuthCard
            title="Create your account"
            subtitle="Keep your links permanently and track every click."
            footer={
                <>
                    Already have an account?{" "}
                    <Link to="/login" className="font-semibold text-signal hover:underline">
                        Log in
                    </Link>
                </>
            }
        >
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <FormField
                    label="Username"
                    id="userName"
                    name="userName"
                    autoComplete="username"
                    placeholder="username"
                    value={form.userName}
                    onChange={handleChange}
                    error={errors.userName}
                />
                <FormField
                    label="Email"
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="operator@domain.com"
                    value={form.email}
                    onChange={handleChange}
                    error={errors.email}
                />
                <FormField
                    label="Password"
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

                {serverError && (
                    <p
                        role="alert"
                        className="flex items-start gap-2 rounded-lg border border-danger-line bg-danger-dim px-3.5 py-3 text-sm text-danger"
                    >
                        <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{serverError}</span>
                    </p>
                )}

                <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-signal py-2.5 font-mono text-sm font-semibold uppercase tracking-wider text-signal-ink transition hover:bg-signal-hover active:scale-[0.99] disabled:opacity-60"
                >
                    {submitting ? "Creating account..." : "Sign up"}
                </button>
            </form>
        </AuthCard>
    );
}
