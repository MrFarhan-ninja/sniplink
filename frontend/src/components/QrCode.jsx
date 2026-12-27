// updated by alpha: QR panel rebuilt as a card with download action and clearer affordances
import { useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";
import Icon from "./Icon";

export default function QrCode({ url }) {
    const box = useRef(null);

    const download = () => {
        const link = document.createElement("a");
        link.href = box.current.querySelector("canvas").toDataURL("image/png");
        link.download = "qr-code.png";
        link.click();
    };

    return (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:flex-row sm:items-center">
            <div ref={box} className="rounded-lg bg-white p-2 shadow-sm ring-1 ring-slate-200">
                <QRCodeCanvas value={url} size={128} marginSize={2} />
            </div>
            <div className="text-center sm:text-left">
                <p className="text-sm font-semibold text-slate-800">Scan or download</p>
                <p className="mt-0.5 text-xs text-slate-500">Point a phone camera at the code, or save it as PNG.</p>
                <button
                    type="button"
                    onClick={download}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
                >
                    <Icon name="qr" className="h-3.5 w-3.5" />
                    Download QR code
                </button>
            </div>
        </div>
    );
}
