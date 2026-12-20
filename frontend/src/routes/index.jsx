import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
    component: Home,
});

function Home() {
    return (
        <div className="max-w-2xl mx-auto px-4 pt-20 text-center">
            <h1 className="text-4xl font-bold">Shorten your links</h1>
            <p className="mt-3 text-slate-500">The shortener form goes here in Step 6.</p>
        </div>
    );
}