"use client";
import {useState, useEffect} from "react";
import {motion, AnimatePresence} from "framer-motion";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Eye,
  IndianRupee,
  Image as ImageIcon,
  Sparkles,
  Loader2,
  Layers,
} from "lucide-react";
import {getMenuItems, deleteMenuItem} from "@/services/menuItemService";
import MenuForm from "./MenuForm";
import MenuItemDetail from "./MenuItemDetail";
import {useToast} from "@/components/Toast";

export default function MenuManagement() {
  const {addToast} = useToast();
  const [items, setItems] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [viewItem, setViewItem] = useState(null);

  const fetchItems = async () => {
    setLoading(true); // Ensure loading is true when fetching starts
    try {
      const token = localStorage.getItem("token");
      const response = await getMenuItems(token);
      setItems(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  // Animation Variants for staggered entrance
  const containerVariants = {
    hidden: {opacity: 0},
    visible: {
      opacity: 1,
      transition: {staggerChildren: 0.1},
    },
  };

  const itemVariants = {
    hidden: {opacity: 0, y: 20},
    visible: {opacity: 1, y: 0, transition: {duration: 0.5, ease: "easeOut"}},
  };

  const handleDelete = async (id) => {
    if (
      window.confirm("Are you sure you want to delete this artisanal item?")
    ) {
      try {
        const token = localStorage.getItem("token");
        await deleteMenuItem(id, token);
        addToast("Item removed from gallery.", "success");
        fetchItems();
      } catch (err) {
        addToast("Failed to delete item.", "error");
      }
    }
  };

  const filteredItems = items.filter((item) =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="space-y-4 pb-5 px-4 md:px-0">
      {/* 1. Header Section */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-border pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-primary">
            <Sparkles size={16} />
            <span className="text-[10px] font-black uppercase tracking-[0.4em]">
              Inventory Master
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-display font-black text-foreground tracking-tighter italic">
            Menu Management
          </h1>
          <p className="text-text-muted text-sm italic font-medium">
            Manage your cafe menu and keep offerings up to date.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto">
          <div className="relative group w-full sm:w-72 lg:w-80">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-primary transition-colors"
              size={18}
            />
            <input
              type="text"
              placeholder="Search dishes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-card border border-border rounded-2xl py-3 md:py-3.5 pl-12 pr-4 text-sm text-foreground outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all shadow-sm"
            />
          </div>
          <button
            onClick={() => {
              setSelectedItem(null);
              setShowForm(true);
            }}
            className="w-full sm:w-auto btn-primary h-12 px-6 md:px-8 flex items-center justify-center gap-2 shadow-xl shadow-primary/20 active:scale-95 transition-transform"
          >
            <Plus size={18} />
            <span className="text-xs uppercase font-black tracking-widest">
              New Item
            </span>
          </button>
        </div>
      </header>

      {/* 2. Content Area with Smooth Transitions */}
      <div className="min-h-[400px] relative">
        <AnimatePresence mode="wait">
          {loading ? (
            /* Premium Loading State */
            <motion.div
              key="loading"
              initial={{opacity: 0}}
              animate={{opacity: 1}}
              exit={{opacity: 0}}
              className="absolute inset-0 flex flex-col items-center justify-center py-20"
            >
              <Loader2 className="animate-spin text-primary mb-4" size={40} />
              <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em]">
                Loading...
              </p>
            </motion.div>
          ) : filteredItems.length > 0 ? (
            /* Staggered Grid Entrance */
            <motion.div
              key="grid"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8"
            >
              {filteredItems.map((item) => (
                <motion.div
                  key={item._id}
                  variants={itemVariants}
                  className="group glass-card overflow-hidden flex flex-col h-full border-border hover:border-primary/40 transition-all shadow-md hover:shadow-lg"
                >
                  <div className="relative h-48 md:h-60 w-full bg-background overflow-hidden">
                    <img
                      src={item.images[0] || "/placeholder-food.jpg"}
                      alt={item.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute top-3 right-3 flex flex-col gap-2 transition-transform duration-300 translate-x-0 lg:translate-x-12 lg:group-hover:translate-x-0">
                      <ActionIcon
                        icon={<Eye size={16} />}
                        onClick={() => setViewItem(item)}
                        color="bg-white/95 text-primary"
                      />
                      <ActionIcon
                        icon={<Edit2 size={16} />}
                        onClick={() => {
                          setSelectedItem(item);
                          setShowForm(true);
                        }}
                        color="bg-white/95 text-primary"
                      />
                      <ActionIcon
                        icon={<Trash2 size={16} />}
                        onClick={() => handleDelete(item._id)}
                        color="bg-error/95 text-white"
                      />
                    </div>
                    <div className="absolute bottom-3 left-3">
                      <span
                        className={`text-[8px] md:text-[9px] font-black px-2.5 py-1 rounded-lg uppercase tracking-widest border backdrop-blur-md ${item.isAvailable ? "bg-success/10 border-success/20 text-success" : "bg-error/10 border-error/20 text-error"}`}
                      >
                        {item.isAvailable ? "Available" : "Out of Stock"}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 md:p-6 flex-1 flex flex-col">
                    <div className="flex items-center gap-2 mb-1">
                      {/* Veg/Non-veg Badge */}
                      <div className={`w-3.5 h-3.5 border-[1.5px] rounded-sm flex items-center justify-center ${item.isVeg ? 'border-green-600' : 'border-red-600'}`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${item.isVeg ? 'bg-green-600' : 'bg-red-600'}`} />
                      </div>
                      <Layers size={10} className="text-secondary" />
                      <span className="text-[8px] font-black text-secondary uppercase tracking-widest">
                        {item.categoryId?.name || "NA"}
                      </span>
                      {item.customizations && item.customizations.length > 0 && (
                        <span className="text-[7px] font-black text-primary bg-primary/10 px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                          {item.customizations.length} options
                        </span>
                      )}
                    </div>
                    <h3 className="font-display font-black text-foreground text-lg md:text-xl tracking-tight italic mb-1.5 truncate">
                      {item.name}
                    </h3>
                  
                    <p className="text-text-muted text-xs leading-relaxed line-clamp-2 mb-4 md:mb-6 italic">
                      {item.description || "Artisanal notes pending."}
                    </p>
                    <div className="mt-auto pt-4 md:pt-5 border-t border-border flex items-center justify-between">
                      <div className="flex flex-col">
                        <p className="text-[8px] md:text-[9px] font-black text-text-muted uppercase tracking-widest mb-0.5 md:mb-1">
                          Price
                        </p>
                        <div className="flex items-center gap-1 text-primary">
                          <IndianRupee size={14} strokeWidth={3} />
                          <span className="text-xl md:text-2xl font-display font-black leading-none">
                            {item.price}
                          </span>
                        </div>
                      </div>
                      <div className="flex -space-x-2">
                        {item.images.slice(0, 3).map((img, i) => (
                          <div
                            key={i}
                            className="w-7 h-7 md:w-8 md:h-8 rounded-full border-2 border-white bg-background overflow-hidden shadow-sm shrink-0"
                          >
                            <img
                              src={img}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            /* Empty State */
            <motion.div
              key="empty"
              initial={{opacity: 0}}
              animate={{opacity: 1}}
              className="flex flex-col items-center justify-center py-16 md:py-20 bg-card/50 rounded-[2rem] md:rounded-[3rem] border border-dashed border-border text-center px-6"
            >
              <div className="w-16 h-16 md:w-20 md:h-20 bg-card rounded-full flex items-center justify-center text-border mb-4 md:mb-6">
                <ImageIcon size={32} />
              </div>
              <h2 className="text-lg md:text-xl font-bold text-foreground mb-2 tracking-tight">
                No creations found
              </h2>
              <p className="text-text-muted text-xs md:text-sm italic">
                Add a new entry to your digital gallery.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showForm && (
          <MenuForm
            item={selectedItem}
            onClose={() => setShowForm(false)}
            refresh={fetchItems}
          />
        )}
        {viewItem && (
          <MenuItemDetail item={viewItem} onClose={() => setViewItem(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}

function ActionIcon({icon, onClick, color}) {
  return (
    <button
      onClick={onClick}
      className={`p-2 md:p-2.5 rounded-lg md:rounded-xl border border-border shadow-lg transition-all hover:scale-110 active:scale-95 ${color}`}
    >
      {icon}
    </button>
  );
}
