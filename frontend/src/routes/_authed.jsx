
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import AppShell from "../components/AppShell";

export const Route = createFileRoute("/_authed")({
    beforeLoad: ({ context }) => {
        if (!context.auth.user) throw redirect({ to: "/login" });
    },
    component: () => (
        <AppShell>
            <Outlet />
        </AppShell>
    ),
});
