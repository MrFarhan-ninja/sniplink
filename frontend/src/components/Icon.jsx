// updated by alpha: single inline icon set (no new dependency) used across the redesigned UI
const paths = {
    link: (
        <>
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
        </>
    ),
    scissors: (
        <>
            <circle cx="6" cy="6" r="3" />
            <circle cx="6" cy="18" r="3" />
            <path d="M20 4 8.12 15.88" />
            <path d="M14.47 14.48 20 20" />
            <path d="M8.12 8.12 12 12" />
        </>
    ),
    copy: (
        <>
            <rect x="9" y="9" width="13" height="13" rx="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </>
    ),
    check: <path d="M20 6 9 17l-5-5" />,
    qr: (
        <>
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
            <path d="M14 14h3v3h-3z" />
            <path d="M21 14v.01M14 21v.01M21 21v.01M18 18v.01" />
        </>
    ),
    trash: (
        <>
            <path d="M3 6h18" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
            <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            <path d="M10 11v6M14 11v6" />
        </>
    ),
    "arrow-left": (
        <>
            <path d="M19 12H5" />
            <path d="m12 19-7-7 7-7" />
        </>
    ),
    "arrow-right": (
        <>
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
        </>
    ),
    "arrow-up-right": (
        <>
            <path d="M7 17 17 7" />
            <path d="M7 7h10v10" />
        </>
    ),
    refresh: (
        <>
            <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
            <path d="M21 3v5h-5" />
        </>
    ),
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    close: (
        <>
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
        </>
    ),
    user: (
        <>
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21a8 8 0 0 1 16 0" />
        </>
    ),
    logout: (
        <>
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <path d="m16 17 5-5-5-5" />
            <path d="M21 12H9" />
        </>
    ),
    chart: (
        <>
            <path d="M3 3v18h18" />
            <path d="M7 15v3M12 10v8M17 6v12" />
        </>
    ),
    trending: (
        <>
            <path d="m3 16 6-6 4 4 8-8" />
            <path d="M15 6h6v6" />
        </>
    ),
    zap: <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />,
    shield: (
        <>
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
            <path d="m9 12 2 2 4-4" />
        </>
    ),
    clock: (
        <>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
        </>
    ),
    globe: (
        <>
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18" />
            <path d="M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18Z" />
        </>
    ),
    device: (
        <>
            <rect x="6" y="2" width="12" height="20" rx="2" />
            <path d="M11 18h2" />
        </>
    ),
    alert: (
        <>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v4M12 16v.01" />
        </>
    ),
    sparkle: (
        <>
            <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
            <path d="M6.5 6.5l2 2M15.5 15.5l2 2M17.5 6.5l-2 2M8.5 15.5l-2 2" />
        </>
    ),
    sun: (
        <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </>
    ),
    moon: <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />,
    replay: (
        <>
            <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
            <path d="M3 3v5h5" />
        </>
    ),
    terminal: (
        <>
            <path d="m4 17 6-6-6-6" />
            <path d="M12 19h8" />
        </>
    ),
    edit: (
        <>
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
        </>
    ),
    eye: (
        <>
            <path d="M2.06 12.35a1 1 0 0 1 0-.7C3.42 7.5 7.36 4.5 12 4.5c4.64 0 8.58 3 9.94 7.15a1 1 0 0 1 0 .7C20.58 16.5 16.64 19.5 12 19.5c-4.64 0-8.58-3-9.94-7.15Z" />
            <circle cx="12" cy="12" r="3" />
        </>
    ),
    "eye-off": (
        <>
            <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c4.64 0 8.58 3 9.94 7.15a1 1 0 0 1 0 .7 10.5 10.5 0 0 1-2.16 3.58" />
            <path d="M6.61 6.61A10.47 10.47 0 0 0 2.06 11.65a1 1 0 0 0 0 .7C3.42 16.5 7.36 19.5 12 19.5a9.9 9.9 0 0 0 5.39-1.61" />
            <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
            <path d="M2 2l20 20" />
        </>
    ),
};

export default function Icon({ name, className = "h-5 w-5", strokeWidth = 1.8, ...rest }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
            className={className}
            {...rest}
        >
            {paths[name] ?? null}
        </svg>
    );
}

// updated by alpha: shared spinner for pending buttons and loaders
export function Spinner({ className = "h-4 w-4" }) {
    return (
        <span
            role="presentation"
            className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent opacity-70 ${className}`}
        />
    );
}
