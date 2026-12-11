"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { initialSeed, type Order, type PrebuiltBuild, type Product } from "@naveed/shared";
import { API_BASE } from "@/lib/api";

export interface CartItem {
  itemType: "product" | "build" | "custom-build";
  slug: string;
  title: string;
  subtitle?: string;
  category?: string;
  price: number;
  qty: number;
  meta?: Record<string, string>;
}

export interface CustomerSession {
  name: string;
  phone: string;
  email?: string;
  city: string;
}

export type ThemeMode = "dark" | "light";

interface StoreContextValue {
  products: Product[];
  builds: PrebuiltBuild[];
  cart: CartItem[];
  wishlist: string[];
  compare: string[];
  customer: CustomerSession | null;
  orders: Order[];
  cartOpen: boolean;
  searchOpen: boolean;
  toast: string | null;
  theme: ThemeMode;
  toggleTheme: () => void;
  setCartOpen: (v: boolean) => void;
  setSearchOpen: (v: boolean) => void;
  addToCart: (item: Omit<CartItem, "qty">, qty?: number) => void;
  updateQty: (slug: string, qty: number) => void;
  removeFromCart: (slug: string) => void;
  clearCart: () => void;
  toggleWishlist: (slug: string) => void;
  toggleCompare: (slug: string) => void;
  clearCompare: () => void;
  loginCustomer: (c: CustomerSession) => void;
  logoutCustomer: () => void;
  recordOrder: (order: Order) => void;
  showToast: (msg: string) => void;
  cartCount: number;
  subtotal: number;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const STORAGE_KEY = "naveed_store_v1";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(() => initialSeed.products.filter((p) => p.status !== "DRAFT"));
  const [builds, setBuilds] = useState<PrebuiltBuild[]>(initialSeed.builds);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [compare, setCompare] = useState<string[]>([]);
  const [customer, setCustomer] = useState<CustomerSession | null>(null);
  const [orders, setOrders] = useState<Order[]>(initialSeed.orders);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [hydrated, setHydrated] = useState(false);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem("naveed_theme", next);
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  // Hydrate client storage + sync with Node API if online
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("naveed_theme");
      if (savedTheme === "light" || savedTheme === "dark") {
        setTheme(savedTheme);
        document.documentElement.dataset.theme = savedTheme;
      }
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.cart)) setCart(parsed.cart);
        if (Array.isArray(parsed.wishlist)) setWishlist(parsed.wishlist);
        if (Array.isArray(parsed.compare)) setCompare(parsed.compare);
        if (parsed.customer) setCustomer(parsed.customer);
        if (Array.isArray(parsed.orders) && parsed.orders.length) setOrders(parsed.orders);
      }
    } catch {
      // ignore
    }
    setHydrated(true);

    fetch(`${API_BASE}/storefront`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        if (Array.isArray(data.products)) setProducts(data.products);
        if (Array.isArray(data.builds)) setBuilds(data.builds);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ cart, wishlist, compare, customer, orders })
      );
    } catch {
      // ignore
    }
  }, [cart, wishlist, compare, customer, orders, hydrated]);

  // Cmd/Ctrl + K search shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const addToCart = useCallback(
    (item: Omit<CartItem, "qty">, qty = 1) => {
      setCart((prev) => {
        const idx = prev.findIndex((i) => i.slug === item.slug);
        if (idx !== -1) {
          const next = [...prev];
          next[idx] = { ...next[idx], qty: next[idx].qty + qty };
          return next;
        }
        return [...prev, { ...item, qty }];
      });
      setCartOpen(true);
      showToast(`Added ${item.title} to cart`);
    },
    [showToast]
  );

  const updateQty = useCallback((slug: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((i) => i.slug !== slug));
      return;
    }
    setCart((prev) => prev.map((i) => (i.slug === slug ? { ...i, qty } : i)));
  }, []);

  const removeFromCart = useCallback((slug: string) => {
    setCart((prev) => prev.filter((i) => i.slug !== slug));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback(
    (slug: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(slug);
        showToast(exists ? "Removed from wishlist" : "Saved to wishlist");
        return exists ? prev.filter((s) => s !== slug) : [...prev, slug];
      });
    },
    [showToast]
  );

  const toggleCompare = useCallback(
    (slug: string) => {
      setCompare((prev) => {
        if (prev.includes(slug)) {
          showToast("Removed from compare");
          return prev.filter((s) => s !== slug);
        }
        if (prev.length >= 4) {
          showToast("Compare supports up to 4 products");
          return prev;
        }
        showToast("Added to compare");
        return [...prev, slug];
      });
    },
    [showToast]
  );

  const clearCompare = useCallback(() => setCompare([]), []);

  const loginCustomer = useCallback(
    (c: CustomerSession) => {
      setCustomer(c);
      showToast(`Signed in as ${c.name}`);
    },
    [showToast]
  );

  const logoutCustomer = useCallback(() => {
    setCustomer(null);
    showToast("Signed out");
  }, [showToast]);

  const recordOrder = useCallback((order: Order) => {
    setOrders((prev) => [order, ...prev]);
  }, []);

  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.qty, 0), [cart]);
  const subtotal = useMemo(() => cart.reduce((s, i) => s + i.price * i.qty, 0), [cart]);

  return (
    <StoreContext.Provider
      value={{
        products,
        builds,
        cart,
        wishlist,
        compare,
        customer,
        orders,
        cartOpen,
        searchOpen,
        toast,
        theme,
        toggleTheme,
        setCartOpen,
        setSearchOpen,
        addToCart,
        updateQty,
        removeFromCart,
        clearCart,
        toggleWishlist,
        toggleCompare,
        clearCompare,
        loginCustomer,
        logoutCustomer,
        recordOrder,
        showToast,
        cartCount,
        subtotal,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
