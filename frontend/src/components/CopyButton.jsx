import { useEffect, useRef, useState } from "react";

export default function CopyButton({ text, className = "" }) {
    const [copied, setCopied] = useState(false);
    const timer = useRef(null);

    
    useEffect(() => () => clearTimeout(timer.current), []);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            clearTimeout(timer.current);
            timer.current = setTimeout(() => setCopied(false), 1800);
        } catch {
            
            window.prompt("Copy this link:", text);
        }
    };

    return (
        <button
            type="button"
            onClick={handleCopy}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                copied
                    ? "bg-green-100 text-green-700"
                    : "bg-slate-900 text-white hover:bg-slate-700"
            } ${className}`}
        >
            {copied ? "Copied!" : "Copy"}
        </button>
    );
}