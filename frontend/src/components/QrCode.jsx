import { useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";
import Icon from "./Icon";

export default function QrCode({ url }) {
    const box = useRef(null);

    const download = () => {
        const canvas = box.current?.querySelector("canvas");
        if (!canvas) return;
        const link = document.createElement("a");
        link.href = canvas.toDataURL("image/png");
        link.download = "sniplink-qr.png";
        link.click();
    };

    return (
        <div className="flex flex-col items-center gap-4 rounded-lg border border-line bg-canvas p-4 sm:flex-row sm:items-center">
            <div ref={box} className="shrink-0 rounded-lg bg-white p-2 ring-1 ring-line">
                <QRCodeCanvas value={url} size={116} marginSize={2} />
            </div>
            <div className="text-center sm:text-left">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-amberled">
                    QR Routing Matrix
                </p>
                <p className="mt-1 text-sm font-semibold text-ink">Scan or download PNG</p>
                <p className="mt-0.5 text-xs text-muted">
                    Point a phone camera at the matrix code or save it locally for print and sharing.
                </p>
                <button
                    type="button"
                    onClick={download}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-line bg-elevated px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink transition hover:border-signal hover:text-signal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/40"
                >
                    <Icon name="qr" className="h-3.5 w-3.5" />
                    Download QR
                </button>
            </div>
        </div>
    );
}
