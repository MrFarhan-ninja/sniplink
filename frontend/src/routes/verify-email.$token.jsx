import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { verifyEmail } from "../api/auth";
import { getErrorMessage } from "../api/axios";
import AuthCard from "../components/AuthCard";

export const Route = createFileRoute("/verify-email/$token")({
    component: VerifyEmail,
});

function VerifyEmail() {
    const { token } = Route.useParams();
    const [status, setStatus] = useState("loading"); // loading | success | error
    const [message, setMessage] = useState("");
    const called = useRef(false);

    useEffect(() => {
        // The token works only once. In development, StrictMode runs effects twice,
        // and the second call would fail and overwrite the success message.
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
        return <AuthCard title="Verifying your email..." subtitle="This takes a second." />;
    }

    if (status === "success") {
        return (
            <AuthCard
                title="Email verified"
                subtitle="Your account is ready. You can log in now."
            >
                <Link
                    to="/login"
                    className="block w-full text-center rounded-md bg-blue-600 py-2 text-sm font-medium text-white hover:bg-blue-700"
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
                <Link to="/register" className="text-blue-600 hover:underline">
                    Create a new account
                </Link>
            }
        >
            <p className="text-sm text-slate-600 mb-4">
                The link may have expired (links last 30 minutes) or was already used. Log in with
                your email and password, and you'll get a button to send a new link.
            </p>
            <Link
                to="/login"
                className="block w-full text-center rounded-md bg-blue-600 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
                Go to log in
            </Link>
        </AuthCard>
    );
}
