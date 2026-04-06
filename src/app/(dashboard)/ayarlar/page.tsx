"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Users, Shield, Check, X, Eye } from "lucide-react";

const ROLE_LABELS: Record<string, string> = {
  admin: "Admin",
  manager: "Yönetici",
  operator: "Operatör",
};

type Permission = "full" | "view" | "add" | "edit" | "none";

type PermissionRow = {
  module: string;
  admin: Permission;
  manager: Permission;
  operator: Permission;
};

const PERMISSIONS: PermissionRow[] = [
  { module: "Dashboard", admin: "full", manager: "full", operator: "view" },
  { module: "Araç Yönetimi", admin: "full", manager: "add", operator: "view" },
  { module: "Müşteri Yönetimi", admin: "full", manager: "add", operator: "view" },
  { module: "Sözleşmeler", admin: "full", manager: "add", operator: "view" },
  { module: "Ödeme Kayıtları", admin: "full", manager: "add", operator: "add" },
  { module: "Gider Kayıtları", admin: "full", manager: "add", operator: "none" },
  { module: "Cari Hesaplar", admin: "full", manager: "full", operator: "view" },
  { module: "Bakım & Hasar", admin: "full", manager: "add", operator: "view" },
  { module: "SMS Gönderimi", admin: "full", manager: "full", operator: "add" },
  { module: "SMS Şablon/Kural Yönetimi", admin: "full", manager: "add", operator: "none" },
  { module: "Raporlar", admin: "full", manager: "view", operator: "none" },
  { module: "Veri Silme", admin: "full", manager: "none", operator: "none" },
  { module: "Kullanıcı Yönetimi", admin: "full", manager: "none", operator: "none" },
  { module: "Sistem Ayarları", admin: "full", manager: "none", operator: "none" },
];

function PermissionBadge({ perm }: { perm: Permission }) {
  switch (perm) {
    case "full":
      return <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700"><Check className="h-3 w-3" />Tam Yetki</span>;
    case "add":
      return <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-700"><Check className="h-3 w-3" />Ekle/Düzenle</span>;
    case "view":
      return <span className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-medium text-yellow-700"><Eye className="h-3 w-3" />Sadece Görüntüle</span>;
    case "edit":
      return <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-700"><Check className="h-3 w-3" />Düzenle</span>;
    case "none":
      return <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700"><X className="h-3 w-3" />Erişim Yok</span>;
  }
}

export default function SettingsPage() {
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === "admin";
  const currentRole = session?.user?.role || "operator";

  return (
    <div>
      <PageHeader title="Ayarlar" breadcrumbs={[{ label: "Anasayfa", href: "/" }, { label: "Ayarlar" }]} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
        {isAdmin && (
          <Link href="/ayarlar/kullanicilar" className="rounded-lg border border-border p-6 hover:border-primary hover:bg-primary/5 transition-colors group">
            <div className="flex items-center gap-3 mb-2">
              <Users className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
              <h3 className="font-semibold">Kullanıcı Yönetimi</h3>
            </div>
            <p className="text-sm text-muted-foreground">Kullanıcı ekle, düzenle ve rollerini yönet</p>
          </Link>
        )}
        <div className="rounded-lg border border-border p-6">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="h-5 w-5 text-muted-foreground" />
            <h3 className="font-semibold">Hesap Bilgileri</h3>
          </div>
          <p className="text-sm text-muted-foreground">
            {session?.user?.name} ({session?.user?.email})<br />
            Rol: <span className="font-medium">{ROLE_LABELS[currentRole] || currentRole}</span>
          </p>
        </div>
      </div>

      {/* Roller ve Yetkiler Tablosu */}
      <div className="mt-8 max-w-5xl">
        <div className="flex items-center gap-3 mb-4">
          <Shield className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">Roller ve Yetkiler</h2>
        </div>
        <div className="rounded-lg border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/50">
                  <th className="text-left px-4 py-3 font-semibold">Modül</th>
                  <th className="text-center px-4 py-3 font-semibold">
                    <span className={currentRole === "admin" ? "underline decoration-primary decoration-2 underline-offset-4" : ""}>Admin</span>
                  </th>
                  <th className="text-center px-4 py-3 font-semibold">
                    <span className={currentRole === "manager" ? "underline decoration-primary decoration-2 underline-offset-4" : ""}>Yönetici</span>
                  </th>
                  <th className="text-center px-4 py-3 font-semibold">
                    <span className={currentRole === "operator" ? "underline decoration-primary decoration-2 underline-offset-4" : ""}>Operatör</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {PERMISSIONS.map((row, i) => (
                  <tr key={row.module} className={i % 2 === 0 ? "bg-white" : "bg-muted/20"}>
                    <td className="px-4 py-2.5 font-medium">{row.module}</td>
                    <td className="px-4 py-2.5 text-center"><PermissionBadge perm={row.admin} /></td>
                    <td className="px-4 py-2.5 text-center"><PermissionBadge perm={row.manager} /></td>
                    <td className="px-4 py-2.5 text-center"><PermissionBadge perm={row.operator} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-3">
          * Mevcut rolünüz tablo başlığında altı çizili olarak gösterilmektedir.
        </p>
      </div>
    </div>
  );
}
