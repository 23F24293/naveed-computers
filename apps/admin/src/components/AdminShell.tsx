"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertTriangle,
  Boxes,
  Cpu,
  ExternalLink,
  FileText,
  FolderTree,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  MonitorCheck,
  Moon,
  Package,
  PackagePlus,
  Percent,
  Settings,
  ShoppingBag,
  Star,
  Sun,
  Ticket,
  Truck,
  Users,
  UserCog,
  X,
} from "lucide-react";
import { adminFetch, clearAdminSession, getAdminUser, getToken, type AdminUser } from "@/lib/adminApi";
import { STORE_URL } from "./ui";

interface StockSummary { outOfStock: number; lowStock: number; threshold: number }

const NAV_GROUPS = [
  {
    label: "Main",
    items: [
      { href: "/", label: "Dashboard", icon: LayoutDashboard },
      { href: "/orders", label: "Orders", icon: ShoppingBag },
    ],
  },
  {
    label: "Products",
    items: [
      { href: "/products", label: "All products", icon: Package },
      { href: "/products/new", label: "Add product", icon: PackagePlus },
      { href: "/inventory", label: "Stock alerts", icon: Boxes, badge: "stock" as const },
      { href: "/categories", label: "Categories & brands", icon: FolderTree },
      { href: "/builds", label: "Prebuilt PCs", icon: MonitorCheck },
    ],
  },
  {
    label: "Marketing",
    items: [
      { href: "/discounts", label: "Sales & discounts", icon: Percent },
      { href: "/coupons", label: "Coupons", icon: Ticket },
      { href: "/bundles", label: "Bundle deals", icon: Cpu },
      { href: "/homepage", label: "Homepage", icon: LayoutTemplate },
    ],
  },
  {
    label: "Store",
    items: [
      { href: "/customers", label: "Customers", icon: Users },
      { href: "/reviews", label: "Reviews", icon: Star },
      { href: "/delivery", label: "Delivery cities", icon: Truck },
      { href: "/pages", label: "Pages & policies", icon: FileText },
      { href: "/staff", label: "Staff", icon: UserCog },
      { href: "/settings", label: "Settings", icon: Settings },
    ],
  },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href === "/products") return pathname === "/products" || (/^\/products\/[^/]+$/.test(pathname) && pathname !== "/products/new");
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function AdminShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [ready, setReady] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [stock, setStock] = useState<StockSummary | null>(null);
  const [bannerHidden, setBannerHidden] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("naveed_admin_theme");
    if (saved === "light" || saved === "dark") {
      setTheme(saved);
      document.documentElement.dataset.theme = saved;
    }
    const token = getToken();
    const u = getAdminUser();
    if (!token || !u) {
      router.replace("/login");
      return;
    }
    setUser(u);
    setReady(true);
  }, [router]);

  const loadStock = useCallback(() => {
    adminFetch<StockSummary>("/admin/stock-summary")
      .then((s) => {
        setStock(s);
        // Re-show the reminder whenever the numbers change after it was dismissed.
        const key = `${s.outOfStock}:${s.lowStock}`;
        setBannerHidden(sessionStorage.getItem("naveed_stock_banner") === key);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!ready) return;
    loadStock();
    window.addEventListener("naveed:stock-changed", loadStock);
    return () => window.removeEventListener("naveed:stock-changed", loadStock);
  }, [ready, loadStock]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    localStorage.setItem("naveed_admin_theme", next);
  };

  if (!ready) {
    return <div className="grid min-h-screen place-items-center text-sm text-muted">Loading…</div>;
  }

  const alertCount = stock ? stock.outOfStock + stock.lowStock : 0;
  const showBanner = stock && alertCount > 0 && !bannerHidden && pathname !== "/inventory";

  const sidebar = (
    <div className="flex h-full flex-col border-r border-line bg-surface">
      <Link href="/" className="flex items-center gap-2.5 border-b border-line px-5 py-4" onClick={() => setMobileOpen(false)}>
        <span className="grid h-8 w-8 place-items-center bg-lime text-white">
          <Cpu size={17} strokeWidth={2.5} aria-hidden="true" />
        </span>
        <span className="leading-tight">
          <span className="block font-display text-sm font-bold tracking-tight">NAVEED</span>
          <span className="block font-mono text-[10px] uppercase tracking-widest text-muted">Admin</span>
        </span>
      </Link>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Admin navigation">
        {NAV_GROUPS.map((g) => (
          <div key={g.label}>
            <p className="mb-1 px-3 font-mono text-[10px] uppercase tracking-widest text-muted">{g.label}</p>
            <ul>
              {g.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(pathname, item.href);
                const badge = "badge" in item && item.badge === "stock" && alertCount > 0 ? alertCount : null;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-2.5 border-l-2 px-3 py-2 text-sm transition ${
                        active ? "border-lime bg-lime/10 font-semibold text-fg" : "border-transparent text-muted hover:bg-raised hover:text-fg"
                      }`}
                    >
                      <Icon size={16} className={active ? "text-lime" : ""} aria-hidden="true" />
                      <span className="flex-1">{item.label}</span>
                      {badge !== null && (
                        <span className="round min-w-5 bg-danger px-1.5 text-center font-mono text-[10px] font-bold leading-5 text-white" aria-label={`${badge} stock alerts`}>
                          {badge > 999 ? "999+" : badge}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-line p-4">
        <p className="truncate text-sm font-semibold">{user?.name}</p>
        <p className="font-mono text-[11px] text-muted">{user?.role}</p>
        <button
          onClick={() => {
            clearAdminSession();
            router.push("/login");
          }}
          className="btn-ghost mt-3 flex w-full items-center justify-center gap-2 px-3 py-2 text-xs"
        >
          <LogOut size={14} aria-hidden="true" /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 lg:block">{sidebar}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-64">{sidebar}</aside>
          <button onClick={() => setMobileOpen(false)} aria-label="Close menu" className="relative z-10 m-3 grid h-9 w-9 place-items-center border border-line bg-surface">
            <X size={16} />
          </button>
        </div>
      )}

      <div className="min-w-0 flex-1">
        {showBanner && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-warn/30 bg-warn/10 px-5 py-2.5 text-sm sm:px-8" role="status">
            <AlertTriangle size={16} className="shrink-0 text-warn" aria-hidden="true" />
            <p className="flex-1">
              <span className="font-semibold">Stock reminder:</span>{" "}
              {stock.outOfStock > 0 && <span>{stock.outOfStock} product{stock.outOfStock === 1 ? " is" : "s are"} out of stock</span>}
              {stock.outOfStock > 0 && stock.lowStock > 0 && " and "}
              {stock.lowStock > 0 && <span>{stock.lowStock} running low ({stock.threshold} or fewer left)</span>}.
            </p>
            <Link href="/inventory" className="font-semibold text-lime hover:underline">
              Review stock →
            </Link>
            <button
              onClick={() => {
                sessionStorage.setItem("naveed_stock_banner", `${stock.outOfStock}:${stock.lowStock}`);
                setBannerHidden(true);
              }}
              aria-label="Hide stock reminder"
              className="text-muted hover:text-fg"
            >
              <X size={16} />
            </button>
          </div>
        )}

        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line bg-surface/60 px-5 py-4 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button onClick={() => setMobileOpen(true)} className="grid h-10 w-10 shrink-0 place-items-center border border-line lg:hidden" aria-label="Open menu">
              <Menu size={18} />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-xl font-semibold tracking-tight">{title}</h1>
              {subtitle && <p className="truncate text-sm text-muted">{subtitle}</p>}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {actions}
            <a href={STORE_URL} target="_blank" rel="noopener noreferrer" className="btn-ghost inline-flex h-9 items-center gap-1.5 px-3 text-xs" title="Open the store in a new tab">
              <ExternalLink size={14} aria-hidden="true" /> View store
            </a>
            <button
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              title={theme === "dark" ? "Light mode" : "Dark mode"}
              className="btn-ghost grid h-9 w-9 place-items-center"
            >
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </header>

        <main className="p-5 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
