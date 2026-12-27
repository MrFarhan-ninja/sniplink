import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import { useToast } from "./Toast";

export default function CopyButton({ text, className = "", label, size = "md", showToast = true }) {
    const [copied, setCopied] = useState(false);
    const timer = useRef(null);
    const toast = useToast();

    useEffect(() => () => clearTimeout(timer.current), []);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            clearTimeout(timer.current);
            timer.current = setTimeout(() => setCopied(false), 1800);
            if (showToast) {
                toast.push({ title: "COPIED TO CLIPBOARD", description: text, variant: "success" });
            }
        } catch {
            window.prompt("Copy this link:", text);
        }
    };

    const pad = size === "sm" ? "px-2.5 py-1.5 text-[11px]" : "px-3.5 py-2 text-xs";
    const icon = size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5";

    return (
        <button
            type="button"
            onClick={handleCopy}
            aria-label={copied ? "Link copied" : label ?? "Copy link"}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border font-mono font-semibold uppercase tracking-wider transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/40 ${
                copied
                    ? "border-signal-line bg-signal-dim text-signal"
                    : "border-line bg-elevated text-ink hover:border-signal hover:text-signal"
            } ${pad} ${className}`}
        >
            <Icon name={copied ? "check" : "copy"} className={icon} strokeWidth={2.2} />
            {copied ? "Copied" : "Copy"}
        </button>
    );
}
