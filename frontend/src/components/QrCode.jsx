import { useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";

export default function QrCode({ url }) {
  const box = useRef(null);

  const download = () => {
    const link = document.createElement("a");
    link.href = box.current.querySelector("canvas").toDataURL("image/png");
    link.download = "qr-code.png";
    link.click();
  };

  return (
    <div className="mt-4 flex flex-col items-center gap-2">
      <div ref={box} className="bg-white">
        <QRCodeCanvas value={url} size={192} marginSize={4} />
      </div>
      <button type="button" onClick={download} className="underline">
        Download QR code
      </button>
    </div>
  );
}
