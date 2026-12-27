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
    const [status, setStatus] = useState("loading");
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
            <AuthCard title="Verifying your email..." subtitle="This only takes a moment.">
                <div className="flex flex-col gap-3 rounded-lg border border-line bg-canvas p-4">
                    <div className="h-1 w-full overflow-hidden rounded-full bg-line">
                        <div className="animate-train h-full w-1/4 rounded-full bg-signal" />
                    </div>
                    <p className="font-mono text-xs text-muted">Validating verification token...</p>
                </div>
            </AuthCard>
        );
    }

    if (status === "success") {
        return (
            <AuthCard title="Email verified" subtitle="Your account is active. You can log in now.">
                <div className="mb-4 flex items-center gap-3 rounded-lg border border-signal-line bg-signal-dim p-3.5 text-sm text-signal">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-signal text-signal-ink">
                        <Icon name="check" className="h-3.5 w-3.5" strokeWidth={3} />
                    </span>
                    <span>Verification complete.</span>
                </div>
                <Link
                    to="/login"
                    className="block w-full rounded-lg bg-signal py-2.5 text-center font-mono text-sm font-semibold uppercase tracking-wider text-signal-ink transition hover:bg-signal-hover"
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
                <Link to="/register" className="font-semibold text-signal hover:underline">
                    Create a new account
                </Link>
            }
        >
            <p className="mb-4 rounded-lg border border-amberled-line bg-amberled-dim px-3.5 py-3 text-sm leading-relaxed text-amberled">
                The link may have expired (30 minutes) or already been used. Try logging in to request a
                fresh verification email.
            </p>
            <Link
                to="/login"
                className="block w-full rounded-lg bg-signal py-2.5 text-center font-mono text-sm font-semibold uppercase tracking-wider text-signal-ink transition hover:bg-signal-hover"
            >
                Go to log in
            </Link>
        </AuthCard>
    );
}
