"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { USER_ROLES } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { Plus, Unlock, KeyRound } from "lucide-react";
import { StatusLegend } from "@/components/shared/status-legend";

type User = {
  id: string;
  name: string;
  email: string;
  role: string;
  active: boolean;
  lockedAt: string | null;
  failedAttempts: number;
  mustChangePassword: boolean;
  createdAt: string;
};

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "operator" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [actionMsg, setActionMsg] = useState("");

  const fetchUsers = () => {
    fetch("/api/kullanicilar").then((r) => r.json()).then((d) => { setUsers(d); setLoading(false); });
  };

  useEffect(() => { fetchUsers(); }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true); setError("");
    const res = await fetch("/api/kullanicilar", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form),
    });
    if (!res.ok) { const d = await res.json(); setError(d.error || "Hata"); setSubmitting(false); return; }
    setShowForm(false); setForm({ name: "", email: "", password: "", role: "operator" }); setSubmitting(false);
    fetchUsers();
  }

  async function handleUnlock(userId: string) {
    const res = await fetch(`/api/kullanicilar/${userId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ unlock: true }),
    });
    if (res.ok) {
      setActionMsg("Hesap kilidi kaldırıldı.");
      fetchUsers();
      setTimeout(() => setActionMsg(""), 3000);
    }
  }

  async function handleResetPassword(userId: string, userName: string) {
    if (!confirm(`${userName} kullanıcısının şifresini sıfırlamak istediğinize emin misiniz?`)) return;

    const res = await fetch(`/api/kullanicilar/${userId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resetPassword: true }),
    });
    if (res.ok) {
      const data = await res.json();
      setActionMsg(`Geçici şifre: ${data.tempPassword} — Bu şifreyi kullanıcıya iletin.`);
      fetchUsers();
    }
  }

  const inputClass = "w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <div>
      <PageHeader title="Kullanıcı Yönetimi" breadcrumbs={[{ label: "Ayarlar", href: "/ayarlar" }, { label: "Kullanıcılar" }]}>
        <button onClick={() => setShowForm(!showForm)} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
          <Plus className="h-4 w-4" /> Yeni Kullanıcı
        </button>
      </PageHeader>

      {actionMsg && (
        <div className="rounded-lg bg-blue-50 border border-blue-200 p-3 text-sm text-blue-700 mb-4">
          {actionMsg}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="rounded-lg border border-border p-6 mb-6 max-w-2xl space-y-4">
          {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>}
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium mb-1">Ad *</label><input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
            <div><label className="block text-sm font-medium mb-1">Email *</label><input type="email" className={inputClass} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
            <div>
              <label className="block text-sm font-medium mb-1">Şifre *</label>
              <input type="password" className={inputClass} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={6} />
              <p className="text-xs text-muted-foreground mt-1">En az 6 karakter</p>
            </div>
            <div><label className="block text-sm font-medium mb-1">Rol</label>
              <select className={inputClass} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                {USER_ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </div>
          </div>
          <button type="submit" disabled={submitting} className="rounded-lg bg-primary px-6 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">{submitting ? "Oluşturuluyor..." : "Oluştur"}</button>
        </form>
      )}

      <div className="overflow-hidden rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead><tr className="border-b bg-muted/50">
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Ad</th>
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Email</th>
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Rol</th>
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Durum</th>
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Oluşturulma</th>
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">İşlemler</th>
          </tr></thead>
          <tbody>
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => <tr key={i} className="border-b"><td colSpan={6} className="px-4 py-3"><div className="h-4 w-full animate-pulse rounded bg-muted" /></td></tr>)
            ) : (
              users.map((u) => {
                const role = USER_ROLES.find((r) => r.value === u.role);
                const isLocked = !!u.lockedAt;
                return (
                  <tr key={u.id} className="border-b last:border-0 hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium">{u.name}</td>
                    <td className="px-4 py-3">{u.email}</td>
                    <td className="px-4 py-3">{role?.label || u.role}</td>
                    <td className="px-4 py-3 space-x-1">
                      {isLocked ? (
                        <StatusBadge label="Kilitli" className="bg-red-100 text-red-800" />
                      ) : u.active ? (
                        <StatusBadge label="Aktif" className="bg-green-100 text-green-800" />
                      ) : (
                        <StatusBadge label="Pasif" className="bg-gray-100 text-gray-800" />
                      )}
                      {u.mustChangePassword && (
                        <StatusBadge label="Şifre Değişmeli" className="bg-amber-100 text-amber-800" />
                      )}
                    </td>
                    <td className="px-4 py-3">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        {isLocked && (
                          <button
                            onClick={() => handleUnlock(u.id)}
                            title="Kilidi Kaldır"
                            className="inline-flex items-center gap-1 rounded-md bg-green-50 border border-green-200 px-2 py-1 text-xs font-medium text-green-700 hover:bg-green-100 transition-colors"
                          >
                            <Unlock className="h-3 w-3" />
                            Kilidi Kaldır
                          </button>
                        )}
                        <button
                          onClick={() => handleResetPassword(u.id, u.name)}
                          title="Şifre Sıfırla"
                          className="inline-flex items-center gap-1 rounded-md bg-amber-50 border border-amber-200 px-2 py-1 text-xs font-medium text-amber-700 hover:bg-amber-100 transition-colors"
                        >
                          <KeyRound className="h-3 w-3" />
                          Şifre Sıfırla
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <StatusLegend groups={[
        {
          title: "Kullanıcı Durumu",
          items: [
            { label: "Aktif", color: "bg-green-100 text-green-800", description: "Kullanıcı sisteme giriş yapabilir" },
            { label: "Kilitli", color: "bg-red-100 text-red-800", description: "3 başarısız giriş denemesi sonrası kilitlenmiş, admin kilidi kaldırabilir" },
            { label: "Pasif", color: "bg-gray-100 text-gray-800", description: "Kullanıcı devre dışı, giriş yapamaz" },
            { label: "Şifre Değişmeli", color: "bg-amber-100 text-amber-800", description: "Kullanıcı ilk girişte yeni şifre belirlemeli" },
          ],
        },
        {
          title: "Kullanıcı Rolleri",
          items: [
            { label: "Admin", color: "bg-blue-100 text-blue-800", description: "Tüm yetkilere sahip, sistem yöneticisi" },
            { label: "Yönetici", color: "bg-purple-100 text-purple-800", description: "Raporlar ve finansı görebilir, düzenleme yapabilir" },
            { label: "Operatör", color: "bg-gray-100 text-gray-800", description: "Günlük işlemleri yürütür, sınırlı yetki" },
          ],
        },
      ]} />
    </div>
  );
}
