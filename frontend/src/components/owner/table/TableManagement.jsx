"use client";
import {useState, useEffect} from "react";
import {motion, AnimatePresence} from "framer-motion";
import {
  Plus,
  RefreshCw,
  Trash2,
  Edit3,
  QrCode,
  LayoutGrid,
  Coffee,
  Sparkles,
  MapPin,
} from "lucide-react";
import {getTables, deleteTable} from "@/services/tableService";
import TableForm from "./TableForm";
import QRCodeModal from "./QRCodeModal";
import {useToast} from "@/components/Toast";

export default function TableManagement() {
  const {addToast} = useToast();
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
    if (window.confirm("Terminate this table's digital access?")) {
      try {
        const token = localStorage.getItem("token");
        await deleteTable(id, token);
        addToast("Table infrastructure removed.", "success"); // Success Toast
        fetchTables();
      } catch (err) {
        addToast("Failed to terminate table access.", "error"); // Error Toast
      }
    }
  };

  return (
    <div className="space-y-4 pb-5">
      {/* 🏛️ Artisanal Header Section */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-border pb-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary">
            <LayoutGrid size={16} />
            <span className="text-[10px] font-black uppercase tracking-[0.4em]">
              Floor Infrastructure
            </span>
          </div>
          <h1 className="text-4xl font-display font-black text-foreground tracking-tighter italic">
            Table Management
          </h1>
          <p className="text-text-muted text-sm font-medium italic">
            Command center for your cafe's physical guest flow.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="hidden sm:flex items-center gap-6 px-6 py-3 bg-card border border-border rounded-2xl shadow-sm">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
              <span className="text-[10px] font-black text-foreground uppercase tracking-widest">
                Available:{" "}
                {tables.filter((t) => t.status === "AVAILABLE").length}
              </span>
            </div>
            <div className="w-[1px] h-4 bg-border" />
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-warning" />
              <span className="text-[10px] font-black text-foreground uppercase tracking-widest">
                Occupied: {tables.filter((t) => t.status === "OCCUPIED").length}
              </span>
            </div>
          </div>
          <button
            onClick={fetchTables}
            className="p-3.5 bg-card border border-border rounded-2xl text-text-muted hover:text-primary transition-all shadow-sm"
          >
            <RefreshCw size={20} className={loading ? "animate-spin" : ""} />
          </button>
          <button
            onClick={() => {
              setSelectedTable(null);
              setShowForm(true);
            }}
            className="btn-primary h-14 px-8 shadow-xl shadow-primary/20"
          >
            <Plus size={20} />{" "}
            <span className="font-bold tracking-wide uppercase text-xs">
              Register Table
            </span>
          </button>
        </div>
      </header>

      {/* ☕ Luxury Table Grid */}
      <div className="min-h-[400px]">
        {tables.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-8">
            <AnimatePresence>
              {tables.map((table, idx) => (
                <motion.div
                  layout
                  key={table._id}
                  initial={{opacity: 0, y: 20}}
                  animate={{opacity: 1, y: 0}}
                  transition={{delay: idx * 0.05}}
                  className="glass-card group p-8 flex flex-col items-center text-center relative overflow-hidden"
                >
                  {/* Background Accent Ornament */}
                  <div className="absolute -top-10 -right-10 opacity-[0.03] group-hover:rotate-12 transition-transform duration-700">
                    <Coffee size={120} />
                  </div>

                  <div
                    className={`w-24 h-24 rounded-[2.5rem] flex flex-col items-center justify-center mb-6 border-2 shadow-inner transition-all duration-500 ${table.status === "AVAILABLE" ? "bg-background border-success/30 text-success" : "bg-background border-warning/30 text-warning"}`}
                  >
                    <span className="text-4xl font-display font-black tracking-tighter">
                      {table.tableNumber}
                    </span>
                    <Sparkles size={12} className="mt-1 opacity-50" />
                  </div>

                  <div
                    className={`flex items-center gap-2 mb-8 px-4 py-1.5 rounded-full border ${table.status === "AVAILABLE" ? "bg-success/5 border-success/10 text-success" : "bg-warning/5 border-warning/10 text-warning"}`}
                  >
                    <div
                      className={`w-1.5 h-1.5 rounded-full ${table.status === "AVAILABLE" ? "bg-success" : "bg-warning"} animate-pulse`}
                    />
                    <p className="text-[10px] font-black uppercase tracking-[0.3em]">
                      {table.status}
                    </p>
                  </div>

                  <div className="flex gap-3 pt-6 border-t border-border w-full justify-center">
                    <TableAction
                      icon={<QrCode size={18} />}
                      onClick={() => setShowQR(table)}
                      label="QR"
                    />
                    <TableAction
                      icon={<Edit3 size={18} />}
                      onClick={() => {
                        setSelectedTable(table);
                        setShowForm(true);
                      }}
                      label="Edit"
                    />
                    <TableAction
                      icon={<Trash2 size={18} />}
                      onClick={() => handleDelete(table._id)}
                      danger
                      label="Delete"
                    />
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          /* 🎨 Premium Empty State - Matches Orders Management Professionalism */
          <motion.div
            initial={{opacity: 0, scale: 0.95}}
            animate={{opacity: 1, scale: 1}}
            className="flex flex-col items-center justify-center py-32 bg-card/30 rounded-[3.5rem] border border-dashed border-border text-center px-6"
          >
            <div className="w-20 h-20 bg-background rounded-[2.5rem] flex items-center justify-center text-border border border-border shadow-inner mb-6 transition-all duration-700 hover:rotate-6">
              <LayoutGrid size={40} strokeWidth={1} />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-display font-black text-foreground uppercase tracking-tight italic">
                No Tables Available 
              </h3>
              <p className="text-[10px] font-black text-text-muted uppercase tracking-[0.4em] italic max-w-xs leading-loose">
                Register your cafe's first table to begin curating rituals.
              </p>
            </div>
            <button
              onClick={() => {
                setSelectedTable(null);
                setShowForm(true);
              }}
              className="mt-10 flex items-center gap-2 text-primary hover:text-primary-hover transition-all text-[10px] font-black uppercase tracking-widest group"
            >
              <Plus
                size={16}
                className="group-hover:rotate-90 transition-transform"
              />
              Add First Table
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

function TableAction({icon, onClick, danger, label}) {
  return (
    <button
      onClick={onClick}
      title={label}
      className={`p-3 rounded-xl border border-border transition-all hover:scale-110 active:scale-90 shadow-sm ${danger ? "hover:bg-error hover:text-white hover:border-error" : "hover:bg-primary hover:text-white hover:border-primary"}`}
    >
      {icon}
    </button>
  );
}
