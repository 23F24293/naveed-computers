"use client";

import { useEffect, useState } from "react";
import type { Role, StaffUser } from "@naveed/shared";
import AdminShell from "@/components/AdminShell";
import { adminFetch, initialSeed } from "@/lib/adminApi";

export default function StaffPage() {
  const [staff, setStaff] = useState<StaffUser[]>(initialSeed.staff);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("STAFF");

  useEffect(() => {
    adminFetch<{ items: StaffUser[] }>("/admin/staff").then((d) => setStaff(d.items)).catch(() => {});
  }, []);

  const addStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    try {
      const d = await adminFetch<{ user: StaffUser }>("/admin/staff", { method: "POST", body: JSON.stringify({ name, email, role }) });
      setStaff((prev) => [...prev, d.user]);
    } catch {
      setStaff((prev) => [...prev, { id: `stf-${Date.now()}`, name, email, role, active: true, lastLogin: "Never" }]);
    }
    setName("");
    setEmail("");
  };

  return (
    <AdminShell title="Staff Users & Roles" subtitle="Owner · Manager · Staff access control">
      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <form onSubmit={addStaff} className="panel space-y-4 p-6">
          <h2 className="font-display text-xl font-bold">Add Team Member</h2>
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm" />
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@naveedcomputers.com" className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm" />
          <select value={role} onChange={(e) => setRole(e.target.value as Role)} className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm">
            <option value="OWNER">OWNER (Full Access)</option>
            <option value="MANAGER">MANAGER (Catalog & Promos)</option>
            <option value="STAFF">STAFF (Orders & Inventory only)</option>
          </select>
          <button type="submit" className="btn-lime w-full rounded-full py-3 text-sm font-semibold">Add Account</button>
        </form>

        <div className="panel overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line font-mono text-[11px] uppercase text-muted">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Role</th>
                <th className="p-4">Last Login</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {staff.map((u) => (
                <tr key={u.id}>
                  <td className="p-4">
                    <p className="font-semibold">{u.name}</p>
                    <p className="font-mono text-xs text-muted">{u.email}</p>
                  </td>
                  <td className="p-4">
                    <span className="rounded-full border border-lime/40 bg-lime/10 px-2.5 py-0.5 font-mono text-xs text-lime">{u.role}</span>
                  </td>
                  <td className="p-4 font-mono text-xs text-muted">{u.lastLogin}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
