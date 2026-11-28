"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingBag,
  Search,
  Plus,
  Coffee,
  Loader2,
  MapPin,
  ArrowRight,
  Clock,
  ClipboardList,
  IndianRupee,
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

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 400);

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
          if (!debouncedSearch && !selectedCategory) {
            const uniqueCats = Array.from(
              new Set(response.data.map((i) => i.categoryId?._id).filter(Boolean))
            ).map(
              (id) => response.data.find((i) => i.categoryId?._id === id).categoryId
            );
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

  const getCartKey = (productId, customizations) => {
    if (!customizations || customizations.length === 0) return productId;
    const custStr = customizations
      .map((c) => `${c.groupName}:${c.selected.map((s) => s.name).join(",")}`)
      .join("|");
    return `${productId}__${custStr}`;
  };

  const addToCart = (
    product,
    qty = 1,
    customizations = [],
    specialInstructions = ""
  ) => {
    const hasCustomizations =
      product.customizations && product.customizations.length > 0;

    if (hasCustomizations && customizations.length === 0) {
      setSelectedProduct(product);
      return;
    }

    const cartKey = getCartKey(product._id, customizations);

    let extraPrice = 0;
    customizations.forEach((c) => {
      c.selected.forEach((s) => {
        extraPrice += s.extraPrice || 0;
      });
    });

    setCart((prev) => {
      const existing = prev.find((item) => item.cartKey === cartKey);
      if (existing) {
        return prev.map((item) =>
          item.cartKey === cartKey ? { ...item, quantity: item.quantity + qty } : item
        );
      }
      return [
        ...prev,
        {
          cartKey,
          menuItemId: product._id,
          name: product.name,
          price: product.price,
          extraPrice,
          quantity: qty,
          image: product.images?.[0],
          customizations,
          specialInstructions,
          isVeg: product.isVeg,
        },
      ];
    });
  };

  const totalCount = cart.reduce((a, b) => a + b.quantity, 0);
  const totalCartPrice = cart.reduce(
    (acc, item) => acc + (item.price + (item.extraPrice || 0)) * item.quantity,
    0
  );

  if (loading && items.length === 0) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-background gap-3">
        <Loader2 className="animate-spin text-primary" size={28} />
        <p className="text-xs font-medium text-text-muted">Loading cafe menu...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground pb-28 w-full overflow-x-hidden">
      {/* Compact Cafe Header */}
      <header className="w-full bg-card border-b border-border px-4 md:px-8 py-5">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/15 flex items-center justify-center text-primary shrink-0 overflow-hidden">
              {cafe?.cafeLogo ? (
                <img
                  src={cafe.cafeLogo}
                  className="w-full h-full object-cover"
                  alt="Logo"
                />
              ) : (
                <Coffee size={22} />
              )}
            </div>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-2xl font-display font-bold tracking-tight text-foreground truncate">
                {cafe?.cafeName || "CafeFlow Menu"}
              </h1>
              <div className="flex items-center gap-1.5 text-xs text-text-muted mt-0.5">
                <MapPin size={12} className="text-primary shrink-0" />
                <span className="truncate">
                  {cafe?.cafeAddress || "Welcome to our table menu"}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setShowOrderHistory(true)}
            className="flex items-center gap-2 h-9 px-3.5 bg-background border border-border rounded-xl text-xs font-semibold text-foreground hover:border-primary/40 hover:text-primary transition-colors shrink-0 cursor-pointer"
          >
            <ClipboardList size={15} className="text-primary" />
            <span className="hidden sm:inline">My Orders</span>
            <span className="sm:hidden">Orders</span>
          </button>
        </div>
      </header>

      {/* Sticky Search & Category Pills Bar */}
      <div className="sticky top-0 z-40 bg-card/90 backdrop-blur-md border-b border-border px-4 md:px-8 py-3">
        <div className="max-w-6xl mx-auto space-y-2.5">
          <div className="relative group">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-primary transition-colors"
              size={15}
            />
            <input
              type="text"
              placeholder="Search coffee, snacks, desserts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 bg-background border border-border rounded-xl pl-9 pr-4 text-xs font-medium focus:border-primary focus:ring-2 focus:ring-primary/10 outline-none transition-all"
            />
          </div>

          {categories.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
              <button
                onClick={() => setSelectedCategory("")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                  selectedCategory === ""
                    ? "bg-primary border-primary text-white"
                    : "bg-background border-border text-text-muted hover:text-foreground"
                }`}
              >
                All Items
              </button>
              {categories.map((cat) => (
                <button
                  key={cat._id}
                  onClick={() => setSelectedCategory(cat._id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                    selectedCategory === cat._id
                      ? "bg-primary border-primary text-white"
                      : "bg-background border-border text-text-muted hover:text-foreground"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Menu Grid of Compact Small Boxes */}
      <main className="max-w-6xl mx-auto px-4 md:px-8 py-6 space-y-8">
        {loading && items.length > 0 && (
          <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-primary text-white px-3 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1.5 shadow-md">
            <Loader2 size={12} className="animate-spin" /> Updating...
          </div>
        )}

        {[...categories.map((c) => c._id), "UNGROUPED"].map((catId) => {
          const isUngrouped = catId === "UNGROUPED";
          const catName = isUngrouped
            ? "Chef's Specials"
            : categories.find((c) => c._id === catId)?.name;
          const sectionItems = items.filter((i) =>
            isUngrouped ? !i.categoryId : i.categoryId?._id === catId
          );

          if (sectionItems.length === 0) return null;

          return (
            <section key={catId} className="space-y-3.5">
              <div className="flex items-center gap-3">
                <h2 className="text-base font-display font-bold text-foreground shrink-0">
                  {catName}
                </h2>
                <span className="text-[11px] font-semibold text-text-muted bg-card border border-border px-2 py-0.5 rounded-full">
                  {sectionItems.length}
                </span>
                <div className="h-px bg-border w-full" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {sectionItems.map((item) => {
                  const hasCustomizations =
                    item.customizations && item.customizations.length > 0;
                  return (
                    <motion.div
                      layout
                      key={item._id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className="glass-card p-3.5 flex gap-3.5 items-center group"
                    >
                      {/* Thumbnail Box */}
                      <div
                        onClick={() => setSelectedProduct(item)}
                        className="w-22 h-22 rounded-xl overflow-hidden shrink-0 border border-border bg-background relative cursor-pointer"
                      >
                        <img
                          src={item.images?.[0] || "/placeholder-food.jpg"}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          alt={item.name}
                        />
                        <div
                          className={`absolute top-1.5 left-1.5 w-4 h-4 border-[1.5px] rounded-sm flex items-center justify-center bg-white/95 ${
                            item.isVeg ? "border-green-600" : "border-red-600"
                          }`}
                        >
                          <div
                            className={`w-1.5 h-1.5 rounded-full ${
                              item.isVeg ? "bg-green-600" : "bg-red-600"
                            }`}
                          />
                        </div>
                      </div>

                      {/* Info & Add Box */}
                      <div className="flex-1 min-w-0 flex flex-col justify-between self-stretch py-0.5">
                        <div
                          onClick={() => setSelectedProduct(item)}
                          className="cursor-pointer space-y-1"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm font-display font-semibold text-foreground group-hover:text-primary transition-colors leading-snug truncate">
                              {item.name}
                            </h3>
                          </div>
                          <p className="text-[11px] text-text-muted line-clamp-1">
                            {item.description || "Freshly prepared to order."}
                          </p>
                          <div className="flex items-center gap-2 flex-wrap pt-0.5">
                            {hasCustomizations && (
                              <span className="text-[10px] font-medium text-primary bg-primary/8 px-2 py-0.5 rounded-md">
                                Customizable
                              </span>
                            )}
                            {item.preparationTime > 0 && (
                              <span className="inline-flex items-center gap-1 text-[10px] text-text-muted font-medium">
                                <Clock size={10} /> {item.preparationTime}m
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2">
                          <div className="flex items-center text-primary font-display font-bold text-base">
                            <IndianRupee size={13} strokeWidth={2.5} />
                            <span>{item.price}</span>
                          </div>

                          <button
                            onClick={() => addToCart(item)}
                            className="h-8 px-3 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold flex items-center gap-1 shadow-xs active:scale-95 transition-all cursor-pointer"
                          >
                            <Plus size={14} />
                            <span>Add</span>
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </section>
          );
        })}

        {!loading && items.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 bg-card border border-dashed border-border rounded-2xl text-center px-6">
            <Coffee size={28} className="text-text-muted mb-2" />
            <p className="text-sm font-semibold text-foreground">No items found</p>
            <p className="text-xs text-text-muted mt-0.5">
              Try clearing your search or selecting another category.
            </p>
          </div>
        )}
      </main>

      {/* Floating Basket Bar */}
      <AnimatePresence>
        {cart.length > 0 && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-4 left-4 right-4 z-50"
          >
            <button
              onClick={() => setIsCartOpen(true)}
              className="w-full max-w-md mx-auto h-14 bg-foreground hover:bg-foreground/95 text-white rounded-2xl shadow-xl flex items-center justify-between px-4 border border-white/10 cursor-pointer transition-transform active:scale-[0.99]"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-accent flex items-center justify-center">
                  <ShoppingBag size={16} className="text-white" />
                </div>
                <div className="text-left leading-tight">
                  <p className="text-xs font-semibold">
                    {totalCount} {totalCount === 1 ? "item" : "items"} in basket
                  </p>
                  <p className="text-[11px] text-white/75">₹{totalCartPrice} total</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-semibold bg-white/10 px-3 py-1.5 rounded-xl">
                <span>View Basket</span>
                <ArrowRight size={14} />
              </div>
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
            updateQuantity={(cartKey, d) =>
              setCart((p) =>
                p
                  .map((i) =>
                    i.cartKey === cartKey
                      ? { ...i, quantity: Math.max(0, i.quantity + d) }
                      : i
                  )
                  .filter((i) => i.quantity > 0)
              )
            }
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
