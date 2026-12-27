// updated by alpha: copy button with size variants, icon feedback and an optional toast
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
            // updated by alpha: confirm the copy globally, not only on the button face
            if (showToast) {
                toast.push({ title: "Copied to clipboard", description: text, variant: "success" });
            }
        } catch {
            // updated by alpha: clipboard can be blocked on insecure origins, so offer a manual path
            window.prompt("Copy this link:", text);
        }
    };

    const pad = size === "sm" ? "px-2.5 py-1.5 text-xs" : "px-3 py-1.5 text-sm";
    const icon = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";

    return (
        <button
            type="button"
            onClick={handleCopy}
            aria-label={copied ? "Link copied" : label ?? "Copy link"}
            className={`inline-flex items-center gap-1.5 rounded-lg font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100 ${
                copied
                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                    : "bg-slate-900 text-white hover:bg-slate-700 active:scale-[0.98]"
            } ${pad} ${className}`}
        >
            <Icon name={copied ? "check" : "copy"} className={icon} strokeWidth={2.2} />
            {copied ? "Copied" : "Copy"}
        </button>
    );
}
