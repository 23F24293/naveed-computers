"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Cpu, Lock, Mail, Sparkles } from "lucide-react";
import { adminFetch, setAdminSession, type AdminUser } from "@/lib/adminApi";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("owner@naveedcomputers.com");
  const [password, setPassword] = useState("naveed2026");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const doLogin = async (loginEmail: string, loginPass: string) => {
    setError(null);
    setLoading(true);
    try {
      const data = await adminFetch<{ token: string; user: AdminUser }>("/admin/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: loginEmail, password: loginPass }),
      });
      setAdminSession(data.token, data.user);
      router.push("/");
    } catch {
      // Offline demo fallback if API isn't started yet
      if (loginPass === "naveed2026") {
        const role = loginEmail.includes("owner") ? "OWNER" : loginEmail.includes("manager") ? "MANAGER" : "STAFF";
        setAdminSession("demo-offline-token", {
          id: "stf-demo",
          name: role === "OWNER" ? "Naveed Ahmad" : role === "MANAGER" ? "Tariq Manager" : "Ali Builder",
          email: loginEmail,
          role,
        });
        router.push("/");
      } else {
        setError("Invalid credentials. Use naveed2026 for demo access.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center bg-bg px-4">
      <div className="panel w-full max-w-md p-8 shadow-[0_0_50px_rgb(255_46_84/0.14)]">
        <div className="flex items-center gap-2.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-lime text-black">
            <Cpu size={20} strokeWidth={2.5} />
          </span>
          <div>
            <p className="font-display text-xl font-extrabold">NAVEED ADMIN</p>
            <p className="font-mono text-[10px] uppercase tracking-widest text-lime">Store Command Center</p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            doLogin(email, password);
          }}
          className="mt-7 space-y-4"
        >
          <div>
            <label className="mb-1.5 block text-xs text-muted">Staff Email</label>
            <div className="flex items-center gap-2 rounded-xl border border-line bg-bg px-3.5">
              <Mail size={15} className="text-lime" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-transparent py-3 text-sm outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs text-muted">Password</label>
            <div className="flex items-center gap-2 rounded-xl border border-line bg-bg px-3.5">
              <Lock size={15} className="text-lime" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent py-3 text-sm outline-none"
              />
            </div>
          </div>
          {error && <p className="rounded-xl bg-red-500/10 p-3 text-xs text-red-400">{error}</p>}
          <button type="submit" disabled={loading} className="btn-lime w-full rounded-full py-3 text-sm font-semibold">
            {loading ? "Signing in..." : "Sign In to Portal"}
          </button>
        </form>

        <div className="mt-6 border-t border-line pt-5">
          <p className="mb-2 flex items-center gap-1.5 font-mono text-[10px] uppercase text-muted">
            <Sparkles size={12} className="text-lime" /> Role Quick-Switch (Pass: naveed2026)
          </p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "Owner", email: "owner@naveedcomputers.com" },
              { label: "Manager", email: "manager@naveedcomputers.com" },
              { label: "Staff", email: "staff@naveedcomputers.com" },
            ].map((r) => (
              <button
                key={r.label}
                type="button"
                onClick={() => doLogin(r.email, "naveed2026")}
                className="rounded-xl border border-line bg-bg py-2 font-mono text-xs hover:border-lime hover:text-lime"
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
