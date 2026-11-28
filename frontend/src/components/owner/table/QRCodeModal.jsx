"use client";
import { useToast } from "@/components/Toast";
import {motion} from "framer-motion";
import {X, Download, Printer, Copy, Check, Sparkles} from "lucide-react";
import {QRCodeSVG} from "qrcode.react";
import {useState} from "react";

export default function QRCodeModal({table, onClose}) {
    const { addToast } = useToast()
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(table.qrCodeUrl);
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

      // Notify user that processing has started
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
        
        // Final confirmation toast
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
        initial={{opacity: 0}}
        animate={{opacity: 1}}
        exit={{opacity: 0}}
        onClick={onClose}
        className="absolute inset-0 bg-foreground/40 backdrop-blur-md"
      />

      <motion.div
        initial={{scale: 0.9, opacity: 0, y: 20}}
        animate={{scale: 1, opacity: 1, y: 0}}
        exit={{scale: 0.9, opacity: 0, y: 20}}
        className="z-10 bg-white p-6 md:p-6 rounded-[3.5rem] text-center max-w-md w-full shadow-2xl border border-border overflow-y-auto max-h-[90vh] custom-scrollbar"
      >
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-primary flex items-center justify-center text-white shadow-lg">
              <span className="text-sm font-black">{table.tableNumber}</span>
            </div>
            <div className="text-left">
              <span className="text-[10px] font-black text-primary uppercase tracking-[0.3em] block">
                Guest Access
              </span>
              <span className="text-[8px] font-bold text-text-muted uppercase tracking-widest">
                Digital QR Entry
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-text-muted hover:text-primary transition-colors p-2 bg-background rounded-full"
          >
            <X size={20} />
          </button>
        </div>

        <div className="bg-background p-5 rounded-[3rem] border border-border mb-8 relative group">
          <div className="bg-white p-5 rounded-3xl shadow-xl inline-block border border-border">
            <QRCodeSVG
              id={`qr-table-${table.tableNumber}`}
              value={table.qrCodeUrl}
              size={160}
              level={"H"}
              fgColor="#6F4E37"
            />
          </div>
          <p className="mt-3 text-[10px] font-black text-text-muted uppercase tracking-[0.4em] flex items-center justify-center gap-2">
            {/* <Sparkles size={10} className="text-secondary" /> ID: {table._id} */}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <button
            onClick={downloadQR}
            className="flex flex-col items-center justify-center gap-2 py-3 bg-background rounded-[2rem] border border-border hover:border-primary/30 hover:bg-primary/5 transition-all text-text-muted hover:text-primary"
          >
            <Download size={15} />
            <span className="text-[9px] font-black uppercase tracking-widest">
              Download
            </span>
          </button>
          <button
            onClick={copyToClipboard}
            className="flex flex-col items-center justify-center gap-2 py-3 bg-background rounded-[2rem] border border-border hover:border-primary/30 hover:bg-primary/5 transition-all text-text-muted hover:text-primary"
          >
            {copied ? (
              <Check size={15} className="text-success" />
            ) : (
              <Copy size={15} />
            )}
            <span className="text-[9px] font-black uppercase tracking-widest">
              {copied ? "Copied" : "Copy Link"}
            </span>
          </button>
        </div>

        <button
          className="btn-primary w-full py-3 text-sm uppercase tracking-widest font-black shadow-xl shadow-primary/20"
          onClick={() => window.print()}
        >
          <Printer size={15} />
          <span>Print Table Label</span>
        </button>
      </motion.div>
    </div>
  );
}
