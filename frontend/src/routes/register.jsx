// updated by alpha: sign-up screen restyled with grouped fields and a success state card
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
                    <Link to="/login" className="font-semibold text-brand-700 hover:underline">
                        Go to log in
                    </Link>
                }
            >
                <div className="flex items-start gap-3 rounded-xl bg-brand-50 p-3.5 text-sm text-brand-900 ring-1 ring-brand-100">
                    <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2.6} />
                    <p>
                        Click the link in the email, then log in. Not there yet? Check your spam folder,
                        or resend from the login page.
                    </p>
                </div>
            </AuthCard>
        );
    }

    return (
        <AuthCard
            title="Create your account"
            subtitle="Track your links and see click counts."
            footer={
                <>
                    Already have an account?{" "}
                    <Link to="/login" className="font-semibold text-brand-700 hover:underline">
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
                    hint="At least 8 characters"
                    value={form.password}
                    onChange={handleChange}
                    error={errors.password}
                />

                {serverError && (
                    <p role="alert" className="flex items-start gap-2 rounded-xl bg-rose-50 px-3.5 py-3 text-sm text-rose-700">
                        <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                        {serverError}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-105 active:scale-[0.99] disabled:opacity-60"
                >
                    {submitting ? "Creating account..." : "Sign up"}
                </button>
            </form>
        </AuthCard>
    );
}
