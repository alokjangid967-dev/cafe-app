"use client";
import { useToast } from "@/components/Toast";
import { motion } from "framer-motion";
import { X, Download, Printer, Copy, Check } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";

export default function QRCodeModal({ table, onClose }) {
  const { addToast } = useToast();
  const [copied, setCopied] = useState(false);

  const hostedOrigin = (
    process.env.NEXT_PUBLIC_FRONTEND_URL || "https://cafe-app-self.vercel.app"
  ).replace(/\/$/, "");

  const qrUrl = (() => {
    const raw = table?.qrCodeUrl || "";
    if (!raw) return "";
    if (raw.includes("/customer/") && /localhost|127\.0\.0\.1|cafe-app-roan\.vercel\.app/i.test(raw)) {
      const path = raw.slice(raw.indexOf("/customer/"));
      return `${hostedOrigin}${path}`;
    }
    return raw;
  })();

  const copyToClipboard = () => {
    navigator.clipboard.writeText(qrUrl);
    setCopied(true);
    addToast("Guest access link copied to clipboard.", "success");
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadQR = () => {
    try {
      const svg = document.getElementById(`qr-table-${table.tableNumber}`);
      if (!svg) {
        addToast("Error: QR source not found.", "error");
        return;
      }

      addToast(`Preparing Table ${table.tableNumber} QR for download...`, "success");

      const svgData = new XMLSerializer().serializeToString(svg);
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      const img = new Image();

      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        const pngFile = canvas.toDataURL("image/png");
        const downloadLink = document.createElement("a");
        downloadLink.download = `Table-${table.tableNumber}-QR.png`;
        downloadLink.href = pngFile;
        downloadLink.click();

        addToast("Download started successfully.", "success");
      };

      img.onerror = () => {
        addToast("Failed to generate image. Please try again.", "error");
      };

      img.src = "data:image/svg+xml;base64," + btoa(svgData);
    } catch (err) {
      console.error("QR Download Error:", err);
      addToast("System error during QR generation.", "error");
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        onClick={onClose}
        className="absolute inset-0 bg-foreground/30 backdrop-blur-xs"
      />

      <motion.div
        initial={{ scale: 0.96, opacity: 0, y: 10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.96, opacity: 0, y: 10 }}
        transition={{ duration: 0.18, ease: "easeOut" }}
        className="z-10 bg-card p-6 rounded-2xl text-center max-w-sm w-full shadow-xl border border-border overflow-y-auto max-h-[90vh] custom-scrollbar space-y-4"
      >
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-white font-display font-bold text-sm">
              {table.tableNumber}
            </div>
            <div className="text-left">
              <h3 className="text-sm font-display font-bold text-foreground">
                Table {table.tableNumber} QR
              </h3>
              <p className="text-[11px] text-text-muted">Scan to open menu</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 bg-background hover:bg-card-soft border border-border rounded-lg text-text-muted flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="bg-background p-5 rounded-2xl border border-border flex flex-col items-center">
          <div className="bg-white p-4 rounded-xl shadow-xs border border-border">
            <QRCodeSVG
              id={`qr-table-${table.tableNumber}`}
              value={qrUrl}
              size={168}
              level={"H"}
              fgColor="#6F4E37"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={downloadQR}
            className="flex items-center justify-center gap-2 h-10 bg-background rounded-xl border border-border hover:border-primary/40 hover:bg-card-soft transition-all text-xs font-semibold text-foreground cursor-pointer"
          >
            <Download size={14} className="text-primary" />
            <span>Download</span>
          </button>
          <button
            onClick={copyToClipboard}
            className="flex items-center justify-center gap-2 h-10 bg-background rounded-xl border border-border hover:border-primary/40 hover:bg-card-soft transition-all text-xs font-semibold text-foreground cursor-pointer"
          >
            {copied ? (
              <Check size={14} className="text-success" />
            ) : (
              <Copy size={14} className="text-primary" />
            )}
            <span>{copied ? "Copied" : "Copy Link"}</span>
          </button>
        </div>

        <button
          className="btn-primary w-full h-11 text-xs rounded-xl"
          onClick={() => window.print()}
        >
          <Printer size={15} />
          <span>Print Table Label</span>
        </button>
      </motion.div>
    </div>
  );
}
