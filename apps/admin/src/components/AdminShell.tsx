"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Boxes,
  Cpu,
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
import { clearAdminSession, getAdminUser, getToken, type AdminUser } from "@/lib/adminApi";

const NAV_GROUPS = [
  {
    label: "Overview",
    items: [
      { href: "/", label: "Dashboard", icon: LayoutDashboard },
      { href: "/orders", label: "Orders", icon: ShoppingBag },
    ],
  },
  {
    label: "Catalog",
    items: [
      { href: "/products", label: "Products", icon: Package },
      { href: "/products/new", label: "Add Product", icon: PackagePlus },
      { href: "/categories", label: "Categories & Brands", icon: FolderTree },
      { href: "/inventory", label: "Inventory Alerts", icon: Boxes },
      { href: "/builds", label: "Prebuilt PCs", icon: MonitorCheck },
    ],
  },
  {
    label: "Promotions",
    items: [
      { href: "/discounts", label: "Discounts & Sales", icon: Percent },
      { href: "/coupons", label: "Coupons", icon: Ticket },
      { href: "/bundles", label: "Bundle Deals", icon: Cpu },
    ],
  },
  {
    label: "Customers & Content",
    items: [
      { href: "/customers", label: "Customers", icon: Users },
      { href: "/reviews", label: "Reviews", icon: Star },
      { href: "/homepage", label: "Homepage Content", icon: LayoutTemplate },
      { href: "/pages", label: "Pages & Policies", icon: FileText },
    ],
  },
  {
    label: "Operations",
    items: [
      { href: "/delivery", label: "Delivery Cities", icon: Truck },
      { href: "/staff", label: "Staff & Roles", icon: UserCog },
      { href: "/settings", label: "Settings & Logs", icon: Settings },
    ],
  },
];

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

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    localStorage.setItem("naveed_admin_theme", next);
  };

  if (!ready) {
    return (
      <div className="grid min-h-screen place-items-center font-mono text-xs text-lime">
        BOOTING ADMIN COMMAND CENTER...
      </div>
    );
  }

  const sidebar = (
    <div className="flex h-full flex-col border-r border-line bg-surface px-3 py-5">
      <Link href="/" className="mb-6 flex items-center gap-2.5 px-2 font-display text-lg font-extrabold">
        <span className="grid h-8 w-8 place-items-center rounded-xl bg-lime text-white shadow-[0_0_16px_rgb(255_46_84/0.4)]">
          <Cpu size={17} strokeWidth={2.5} aria-hidden="true" />
        </span>
        <span>
          NAVEED <span className="font-mono text-[10px] text-lime">ADMIN</span>
        </span>
      </Link>

      <nav className="flex-1 space-y-5 overflow-y-auto pr-1" aria-label="Admin navigation">
        {NAV_GROUPS.map((g) => (
          <div key={g.label}>
            <p className="mb-1.5 px-3 font-mono text-[10px] uppercase tracking-widest text-muted">{g.label}</p>
            <ul className="space-y-0.5">
              {g.items.map((item) => {
                const Icon = item.icon;
                const active = item.href === "/" ? pathname === "/" : pathname === item.href || (item.href !== "/products" && pathname.startsWith(item.href));
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition ${
                        active
                          ? "bg-lime font-semibold text-white shadow-[0_0_16px_rgb(255_46_84/0.25)]"
                          : "text-muted hover:bg-raised hover:text-fg"
                      }`}
                    >
                      <Icon size={16} aria-hidden="true" />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="mt-4 border-t border-line pt-4">
        <div className="px-2">
          <p className="text-sm font-semibold">{user?.name}</p>
          <p className="font-mono text-[11px] text-lime">{user?.role}</p>
        </div>
        <button
          onClick={() => {
            clearAdminSession();
            router.push("/login");
          }}
          className="mt-3 flex w-full items-center gap-2 rounded-xl border border-line px-3 py-2 text-xs text-muted hover:border-red-400 hover:text-red-400"
        >
          <LogOut size={14} aria-hidden="true" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-64 shrink-0 lg:block">{sidebar}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/75" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-64">{sidebar}</aside>
          <button onClick={() => setMobileOpen(false)} className="relative z-10 m-3 h-9 w-9 rounded-full bg-surface text-fg grid place-items-center">
            <X size={16} />
          </button>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-4 border-b border-line bg-bg/90 px-5 py-4 backdrop-blur-xl sm:px-8">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileOpen(true)} className="grid h-10 w-10 place-items-center rounded-xl border border-line lg:hidden" aria-label="Menu">
              <Menu size={18} />
            </button>
            <div>
              <h1 className="font-display text-2xl font-bold">{title}</h1>
              {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {actions}
            <button
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              title={theme === "dark" ? "Light mode" : "Dark mode"}
              className="grid h-9 w-9 place-items-center rounded-full border border-line text-muted transition hover:border-lime hover:text-lime"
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
