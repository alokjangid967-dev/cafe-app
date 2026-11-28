"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  RefreshCw,
  Trash2,
  Edit3,
  QrCode,
  LayoutGrid,
  Loader2,
} from "lucide-react";
import { getTables, deleteTable } from "@/services/tableService";
import TableForm from "./TableForm";
import QRCodeModal from "./QRCodeModal";
import { useToast } from "@/components/Toast";

export default function TableManagement() {
  const { addToast } = useToast();
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showQR, setShowQR] = useState(null);
  const [selectedTable, setSelectedTable] = useState(null);

  const fetchTables = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await getTables(token);
      setTables(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm("Remove this table and its QR code?")) {
      try {
        const token = localStorage.getItem("token");
        await deleteTable(id, token);
        addToast("Table removed.", "success");
        fetchTables();
      } catch (err) {
        addToast("Failed to remove table.", "error");
      }
    }
  };

  const availableCount = tables.filter((t) => t.status === "AVAILABLE").length;
  const occupiedCount = tables.filter((t) => t.status === "OCCUPIED").length;

  return (
    <div className="space-y-5 pb-8">
      {/* Compact Header */}
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground tracking-tight">
            Tables & QR Codes
          </h1>
          <p className="text-xs text-text-muted mt-0.5">
            Manage seating availability and guest QR ordering links.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Compact Status Pills */}
          <div className="flex items-center gap-3 px-3.5 h-10 bg-card border border-border rounded-xl text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
              <span className="w-2 h-2 rounded-full bg-success" />
              Free: <strong>{availableCount}</strong>
            </span>
            <span className="w-px h-3.5 bg-border" />
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
              <span className="w-2 h-2 rounded-full bg-warning" />
              Occupied: <strong>{occupiedCount}</strong>
            </span>
          </div>

          <button
            onClick={fetchTables}
            title="Refresh"
            className="w-10 h-10 bg-card border border-border rounded-xl text-text-muted hover:text-primary hover:border-primary/40 transition-all flex items-center justify-center cursor-pointer"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          </button>

          <button
            onClick={() => {
              setSelectedTable(null);
              setShowForm(true);
            }}
            className="btn-primary h-10 px-4 text-xs rounded-xl"
          >
            <Plus size={16} />
            <span>Add Table</span>
          </button>
        </div>
      </header>

      {/* Small Box Table Grid */}
      <div className="min-h-[320px]">
        {loading && tables.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="animate-spin text-primary" size={26} />
            <p className="text-xs text-text-muted">Loading tables...</p>
          </div>
        ) : tables.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5">
            <AnimatePresence>
              {tables.map((table, idx) => {
                const isAvailable = table.status === "AVAILABLE";
                return (
                  <motion.div
                    layout
                    key={table._id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.2, delay: idx * 0.02 }}
                    className="glass-card p-4 flex flex-col items-center text-center gap-3 group"
                  >
                    <div
                      className={`w-14 h-14 rounded-2xl flex items-center justify-center border font-display font-bold text-xl transition-colors ${
                        isAvailable
                          ? "bg-success/8 border-success/25 text-success"
                          : "bg-warning/10 border-warning/30 text-warning"
                      }`}
                    >
                      {table.tableNumber}
                    </div>

                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-foreground">
                        Table {table.tableNumber}
                      </p>
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                          isAvailable
                            ? "bg-success/8 border-success/20 text-success"
                            : "bg-warning/10 border-warning/20 text-warning"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isAvailable ? "bg-success" : "bg-warning"
                          }`}
                        />
                        {table.status}
                      </span>
                    </div>

                    <div className="flex items-center justify-center gap-1.5 pt-3 border-t border-border w-full">
                      <TableAction
                        icon={<QrCode size={14} />}
                        onClick={() => setShowQR(table)}
                        label="View QR"
                      />
                      <TableAction
                        icon={<Edit3 size={14} />}
                        onClick={() => {
                          setSelectedTable(table);
                          setShowForm(true);
                        }}
                        label="Edit"
                      />
                      <TableAction
                        icon={<Trash2 size={14} />}
                        onClick={() => handleDelete(table._id)}
                        danger
                        label="Delete"
                      />
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-20 bg-card/60 rounded-2xl border border-dashed border-border text-center px-6"
          >
            <div className="w-12 h-12 bg-background rounded-2xl flex items-center justify-center text-text-muted border border-border mb-3">
              <LayoutGrid size={22} />
            </div>
            <h3 className="text-base font-display font-semibold text-foreground">
              No tables registered
            </h3>
            <p className="text-xs text-text-muted mt-1 max-w-xs">
              Add your first table to generate a scannable QR ordering link.
            </p>
            <button
              onClick={() => {
                setSelectedTable(null);
                setShowForm(true);
              }}
              className="mt-5 btn-primary h-10 px-5 text-xs rounded-xl"
            >
              <Plus size={15} />
              <span>Add First Table</span>
            </button>
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {showForm && (
          <TableForm
            table={selectedTable}
            onClose={() => setShowForm(false)}
            refresh={fetchTables}
          />
        )}
        {showQR && (
          <QRCodeModal table={showQR} onClose={() => setShowQR(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}

function TableAction({ icon, onClick, danger, label }) {
  return (
    <button
      onClick={onClick}
      title={label}
      className={`w-8 h-8 rounded-lg bg-background border border-border flex items-center justify-center transition-colors cursor-pointer ${
        danger
          ? "text-text-muted hover:bg-error/10 hover:text-error hover:border-error/30"
          : "text-text-muted hover:bg-primary/10 hover:text-primary hover:border-primary/30"
      }`}
    >
      {icon}
    </button>
  );
}
