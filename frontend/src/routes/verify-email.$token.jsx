// updated by alpha: verify-email screen restyled with loading, success and error states
import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { verifyEmail } from "../api/auth";
import { getErrorMessage } from "../api/axios";
import AuthCard from "../components/AuthCard";
import Icon from "../components/Icon";

export const Route = createFileRoute("/verify-email/$token")({
    component: VerifyEmail,
});

function VerifyEmail() {
    const { token } = Route.useParams();
    const [status, setStatus] = useState("loading"); // loading | success | error
    const [message, setMessage] = useState("");
    const called = useRef(false);

    useEffect(() => {
        if (called.current) return;
        called.current = true;

        verifyEmail(token)
            .then(() => setStatus("success"))
            .catch((err) => {
                setMessage(getErrorMessage(err));
                setStatus("error");
            });
    }, [token]);

    if (status === "loading") {
        return (
            <AuthCard title="Verifying your email..." subtitle="This takes a second.">
                <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-brand-600" />
                    Checking your verification link...
                </div>
            </AuthCard>
        );
    }

    if (status === "success") {
        return (
            <AuthCard title="Email verified" subtitle="Your account is ready. You can log in now.">
                <div className="mb-4 flex items-center gap-3 rounded-xl bg-emerald-50 p-3.5 text-sm text-emerald-800 ring-1 ring-emerald-100">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-600 text-white">
                        <Icon name="check" className="h-3.5 w-3.5" strokeWidth={3} />
                    </span>
                    Verification complete.
                </div>
                <Link
                    to="/login"
                    className="block w-full rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 py-2.5 text-center text-sm font-semibold text-white shadow-sm transition hover:brightness-105"
                >
                    Go to log in
                </Link>
            </AuthCard>
        );
    }

    return (
        <AuthCard
            title="Couldn't verify your email"
            subtitle={message}
            footer={
                <Link to="/register" className="font-semibold text-brand-700 hover:underline">
                    Create a new account
                </Link>
            }
        >
            <p className="mb-4 rounded-xl bg-slate-50 px-3.5 py-3 text-sm leading-relaxed text-slate-600">
                The link may have expired (links last 30 minutes) or was already used. Log in with your
                email and password, and you'll get a button to send a new link.
            </p>
            <Link
                to="/login"
                className="block w-full rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 py-2.5 text-center text-sm font-semibold text-white shadow-sm transition hover:brightness-105"
            >
                Go to log in
            </Link>
        </AuthCard>
    );
}
