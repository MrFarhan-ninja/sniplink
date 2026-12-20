import { useState } from "react";
import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../api/axios";
import AuthCard from "../components/AuthCard";
import FormField from "../components/Formfield";

export const Route = createFileRoute("/register")({
    component: Register,
});

// Same rules as the backend, so mistakes are caught before a request is sent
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

    // Already logged in? No reason to see the signup form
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
                    <Link to="/login" className="text-blue-600 hover:underline">
                        Go to log in
                    </Link>
                }
            >
                <p className="text-sm text-slate-600">
                    Click the link in the email, then log in. Not there? Check your spam folder.
                </p>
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
                    <Link to="/login" className="text-blue-600 hover:underline">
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
                    <p role="alert" className="text-sm text-red-600 bg-red-50 rounded-md px-3 py-2">
                        {serverError}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-md bg-blue-600 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                >
                    {submitting ? "Creating account..." : "Sign up"}
                </button>
            </form>
        </AuthCard>
    );
}