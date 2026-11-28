"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ShoppingBag, Search, Plus, Coffee, Loader2, 
  MapPin, ArrowRight, ChevronDown, SlidersHorizontal, Clock, ClipboardList
} from "lucide-react";
import { getCustomerMenuItems } from "@/services/customerServices";
import { useDebounce } from "@/hooks/useDebounce";
import CartDrawer from "./CartDrawer";
import ProductDetailModal from "./ProductDetailModal";
import OrderHistory from "./OrderHistory";

export default function BoutiqueCustomerMenu() {
  const params = useParams();
  const userId = params.userId; 
  const tableId = params.tableId;

  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [cafe, setCafe] = useState(null);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filtering States
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 500); // 500ms delay for backend calls

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showOrderHistory, setShowOrderHistory] = useState(false);

  useEffect(() => {
    if (!userId) return;

    const fetchMenu = async () => {
      setLoading(true);
      try {
        const response = await getCustomerMenuItems(userId, {
          search: debouncedSearch,
          category: selectedCategory,
          available: true,
        });
        setItems(response.data);
        if (response.data.length > 0) {
          setCafe(response.data[0].userId);
          // Only rebuild categories on initial load (no search/category filter)
          if (!debouncedSearch && !selectedCategory) {
            const uniqueCats = Array.from(new Set(response.data.map(i => i.categoryId?._id).filter(Boolean)))
              .map(id => response.data.find(i => i.categoryId?._id === id).categoryId);
            setCategories(uniqueCats);
          }
        }
      } catch (err) { 
        console.error("Menu Fetch Error:", err); 
      } finally { 
        setLoading(false); 
      }
    };
    fetchMenu();
  }, [userId, debouncedSearch, selectedCategory]);

  // Generate a unique cart key for items with different customizations
  const getCartKey = (productId, customizations) => {
    if (!customizations || customizations.length === 0) return productId;
    const custStr = customizations.map(c => `${c.groupName}:${c.selected.map(s => s.name).join(",")}`).join("|");
    return `${productId}__${custStr}`;
  };

  const addToCart = (product, qty = 1, customizations = [], specialInstructions = "") => {
    const hasCustomizations = product.customizations && product.customizations.length > 0;

    // If item has customizations but none were passed, open modal instead
    if (hasCustomizations && customizations.length === 0) {
      setSelectedProduct(product);
      return;
    }

    const cartKey = getCartKey(product._id, customizations);

    // Calculate extra price from customizations
    let extraPrice = 0;
    customizations.forEach(c => {
      c.selected.forEach(s => { extraPrice += s.extraPrice || 0; });
    });

    setCart((prev) => {
      const existing = prev.find((item) => item.cartKey === cartKey);
      if (existing) {
        return prev.map((item) => item.cartKey === cartKey ? { ...item, quantity: item.quantity + qty } : item);
      }
      return [...prev, {
        cartKey,
        menuItemId: product._id,
        name: product.name,
        price: product.price,
        extraPrice,
        quantity: qty,
        image: product.images?.[0],
        customizations,
        specialInstructions,
        isVeg: product.isVeg
      }];
    });
  };

  if (loading && items.length === 0) return (
    <div className="h-screen flex flex-col items-center justify-center bg-background">
      <Loader2 className="animate-spin text-primary mb-4" size={40} />
      <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em]">Curating Your Ritual...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground pb-40 w-full overflow-x-hidden">
      {/* 1. Full-Width Header */}
      <header className="w-full py-12 bg-white space-y-4 text-center border-b border-border relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-primary/[0.02] pointer-events-none" />
        <div className="relative z-10 flex flex-col items-center px-4">
          <div className="w-20 h-20 rounded-[2rem] bg-primary/5 flex items-center justify-center text-primary shadow-inner border border-primary/10 mb-2">
            {cafe?.cafeLogo ? (
              <img src={cafe.cafeLogo} className="w-full h-full object-cover rounded-[2rem]" alt="Logo" />
            ) : (
              <Coffee size={32} />
            )}
          </div>
          <h1 className="text-3xl md:text-5xl font-display font-black tracking-tighter uppercase italic text-foreground">
            {cafe?.cafeName || "demo Cafe"}
          </h1>
          <div className="flex items-center gap-2 mt-2">
            <MapPin size={10} className="text-secondary" />
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-text-muted">
              {cafe?.cafeAddress || "Jaipur, Rajasthan"}
            </span>
          </div>
          {/* Order History Button */}
          <button
            onClick={() => setShowOrderHistory(true)}
            className="mt-4 flex items-center gap-2 px-5 py-2.5 bg-primary/10 border border-primary/20 rounded-2xl text-primary hover:bg-primary/20 transition-all"
          >
            <ClipboardList size={16} />
            <span className="text-[10px] font-black uppercase tracking-widest">My Orders</span>
          </button>
        </div>
      </header>

      {/* 2. Single-Line Filter (Backend Integrated) */}
      <div className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-border px-4 md:px-8 py-4">
        <div className="flex items-center gap-3 w-full max-w-none">
          <div className="relative flex-1 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-primary transition-colors" size={16} />
            <input 
              type="text" 
              placeholder="Search items..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-11 bg-background border border-border rounded-xl pl-11 pr-4 text-xs font-medium focus:border-primary outline-none transition-all shadow-sm"
            />
          </div>
          
          <div className="relative shrink-0 w-[140px] md:w-[200px]">
            <SlidersHorizontal className="absolute left-3 top-1/2 -translate-y-1/2 text-primary" size={14} />
            <select 
              value={selectedCategory} 
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full h-11 bg-background border border-border rounded-xl pl-9 pr-8 text-[9px] font-black uppercase tracking-widest appearance-none outline-none focus:border-primary cursor-pointer shadow-sm"
            >
              <option value="">Category</option>
              {categories.map(cat => (
                <option key={cat._id} value={cat._id}>{cat.name}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" size={12} />
          </div>
        </div>
      </div>

      {/* 3. Grid of Smaller Product Cards */}
      <main className="w-full px-4 md:px-8 py-10 space-y-16">
        {loading && items.length > 0 && (
            <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-primary/90 text-white px-4 py-1 rounded-full text-[8px] font-black uppercase tracking-widest flex items-center gap-2">
                <Loader2 size={10} className="animate-spin" /> Updating...
            </div>
        )}

        {[...categories.map(c => c._id), "UNGROUPED"].map((catId) => {
          const isUngrouped = catId === "UNGROUPED";
          const catName = isUngrouped ? "Chef's Specials" : categories.find(c => c._id === catId)?.name;
          const sectionItems = items.filter(i => (isUngrouped ? !i.categoryId : i.categoryId?._id === catId));
          
          if (sectionItems.length === 0) return null;

          return (
            <section key={catId} className="space-y-6">
              <div className="flex items-center gap-4">
                <h2 className="text-xl font-display font-black uppercase italic tracking-tighter shrink-0">{catName}</h2>
                <div className="h-px bg-border w-full opacity-40" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
                {sectionItems.map((item) => {
                  const hasCustomizations = item.customizations && item.customizations.length > 0;
                  return (
                    <motion.div 
                      layout key={item._id}
                      whileHover={{ y: -5 }}
                      className="bg-card border border-border rounded-[2.5rem] p-5 flex flex-col gap-4 group shadow-sm hover:shadow-xl transition-all relative overflow-hidden"
                    >
                      <div className="flex items-center gap-5 cursor-pointer" onClick={() => setSelectedProduct(item)}>
                        <div className="w-24 h-24 rounded-3xl overflow-hidden shrink-0 border border-border shadow-inner relative">
                          <img src={item.images?.[0]} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={item.name} />
                          {/* Veg/Non-Veg Badge */}
                          <div className={`absolute top-1.5 left-1.5 w-4 h-4 border-[1.5px] rounded-sm flex items-center justify-center bg-white ${item.isVeg ? 'border-green-600' : 'border-red-600'}`}>
                            <div className={`w-2 h-2 rounded-full ${item.isVeg ? 'bg-green-600' : 'bg-red-600'}`} />
                          </div>
                        </div>
                        <div className="flex-1 space-y-1">
                          <h4 className="text-base font-black uppercase italic tracking-tight group-hover:text-primary transition-colors leading-tight">{item.name}</h4>
                          <p className="text-2xl font-display font-black text-primary">₹{item.price}</p>
                          {hasCustomizations && (
                            <span className="text-[8px] font-black text-secondary uppercase tracking-widest bg-secondary/10 px-2 py-0.5 rounded-full">Customizable</span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-2">
                         <div className="flex items-center gap-2 flex-1 pr-4">
                           <p className="text-[10px] text-text-muted italic line-clamp-1 font-medium opacity-60 group-hover:opacity-100 transition-opacity">
                             {item.description || "Artisanal notes pending."}
                           </p>
                           {item.preparationTime > 0 && (
                             <span className="flex items-center gap-0.5 text-[9px] text-text-muted font-bold shrink-0">
                               <Clock size={9} /> {item.preparationTime}m
                             </span>
                           )}
                         </div>
                         <button 
                           onClick={() => addToCart(item)}
                           className="w-12 h-12 rounded-2xl bg-primary text-white flex items-center justify-center shadow-lg active:scale-90 transition-all hover:bg-primary-hover shrink-0"
                         >
                           <Plus size={22} />
                         </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </main>

      {/* 4. Cart & Modals */}
      <AnimatePresence>
        {cart.length > 0 && (
          <motion.div initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }} className="fixed bottom-10 left-6 right-6 z-50">
            <button onClick={() => setIsCartOpen(true)} className="w-full max-w-md mx-auto h-16 bg-foreground rounded-[2rem] shadow-2xl flex items-center justify-between px-8 border border-white/10 ring-4 ring-background">
              <div className="flex items-center gap-4">
                <div className="bg-primary p-2.5 rounded-xl"><ShoppingBag size={18} className="text-white" /></div>
                <div className="flex flex-col items-start leading-none">
                  <span className="text-xs font-black text-white uppercase tracking-widest">{cart.reduce((a, b) => a + b.quantity, 0)} Selected</span>
                </div>
              </div>
              <ArrowRight size={20} className="text-white" />
            </button>
          </motion.div>
        )}
        {selectedProduct && (
          <ProductDetailModal 
            product={selectedProduct} 
            onClose={() => setSelectedProduct(null)} 
            onAdd={addToCart} 
          />
        )}
        {isCartOpen && (
          <CartDrawer 
            cart={cart} 
            updateQuantity={(cartKey, d) => setCart(p => p.map(i => i.cartKey === cartKey ? {...i, quantity: Math.max(0, i.quantity + d)} : i).filter(i => i.quantity > 0))} 
            clearCart={() => setCart([])}
            onClose={() => setIsCartOpen(false)} 
            userId={userId} 
            tableId={tableId} 
          />
        )}
        {showOrderHistory && (
          <OrderHistory 
            tableId={tableId} 
            onClose={() => setShowOrderHistory(false)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}