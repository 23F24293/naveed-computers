"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Cpu, Phone, Sparkles } from "lucide-react";
import PageShell from "@/components/PageShell";
import { useStore } from "@/context/StoreContext";

export default function LoginPage() {
  const router = useRouter();
  const { loginCustomer } = useStore();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Peshawar");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    loginCustomer({ name, phone, city });
    router.push("/account");
  };

  return (
    <PageShell>
      <div className="mx-auto max-w-md px-5 py-8">
        <div className="glow-card p-8">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-lime">
            <Cpu size={15} aria-hidden="true" /> Customer Portal
          </div>
          <h1 className="mt-2 font-display text-3xl font-bold">Sign in with Phone</h1>
          <p className="mt-2 text-sm text-muted">Access your saved builds, order history, and faster COD checkout.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs text-muted">Your Name</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Hamza Afridi"
                className="w-full rounded-xl border border-line bg-bg px-4 py-3 text-sm outline-none focus:border-lime"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs text-muted">WhatsApp / Mobile Number</label>
              <div className="flex items-center gap-2 rounded-xl border border-line bg-bg px-4">
                <Phone size={15} className="text-lime" aria-hidden="true" />
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0315-9921044"
                  className="w-full bg-transparent py-3 font-mono text-sm outline-none"
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs text-muted">City</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl border border-line bg-bg px-4 py-3 text-sm outline-none focus:border-lime"
              >
                <option value="Peshawar">Peshawar</option>
                <option value="Nowshera">Nowshera</option>
                <option value="Islamabad / Rawalpindi">Islamabad / Rawalpindi</option>
                <option value="Lahore">Lahore</option>
                <option value="Karachi">Karachi</option>
              </select>
            </div>
            <button type="submit" className="btn-lime w-full rounded-full py-3.5 text-sm font-semibold">
              Continue to Account
            </button>
          </form>

          <button
            onClick={() => {
              loginCustomer({ name: "Hamza Afridi", phone: "0315-9921044", city: "Peshawar" });
              router.push("/account");
            }}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-line py-2.5 font-mono text-xs text-muted hover:border-lime hover:text-lime"
          >
            <Sparkles size={14} className="text-lime" aria-hidden="true" /> Quick Demo Sign-In
          </button>
        </div>
      </div>
    </PageShell>
  );
}
