"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { MAINTENANCE_TYPES, DAMAGE_SEVERITY, DAMAGE_STATUS } from "@/lib/constants";
import { formatTL, formatDate } from "@/lib/format";
import { Plus } from "lucide-react";
import { StatusLegend } from "@/components/shared/status-legend";
import { useSession } from "next-auth/react";

type MaintenanceRow = {
  id: string; tip: string; aciklama: string; baslangic: string; durum: string; maliyet: number;
  vehicle: { plaka: string; marka: string; model: string };
};

type DamageRow = {
  id: string; aciklama: string; tarih: string; siddet: string; durum: string; maliyet: number;
  vehicle: { plaka: string; marka: string; model: string };
};

const maintenanceCols: ColumnDef<MaintenanceRow, unknown>[] = [
  { accessorKey: "baslangic", header: "Tarih", cell: ({ row }) => formatDate(row.original.baslangic) },
  { id: "arac", header: "Araç", cell: ({ row }) => row.original.vehicle.plaka },
  { accessorKey: "tip", header: "Tip", cell: ({ row }) => MAINTENANCE_TYPES.find((t) => t.value === row.original.tip)?.label || row.original.tip },
  { accessorKey: "aciklama", header: "Açıklama" },
  { accessorKey: "maliyet", header: "Maliyet", cell: ({ row }) => formatTL(row.original.maliyet) },
  { accessorKey: "durum", header: "Durum", cell: ({ row }) => <StatusBadge label={row.original.durum === "tamamlandi" ? "Tamamlandı" : "Devam"} className={row.original.durum === "tamamlandi" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"} /> },
];

const damageCols: ColumnDef<DamageRow, unknown>[] = [
  { accessorKey: "tarih", header: "Tarih", cell: ({ row }) => formatDate(row.original.tarih) },
  { id: "arac", header: "Araç", cell: ({ row }) => row.original.vehicle.plaka },
  { accessorKey: "aciklama", header: "Açıklama" },
  { accessorKey: "siddet", header: "Şiddet", cell: ({ row }) => { const s = DAMAGE_SEVERITY[row.original.siddet as keyof typeof DAMAGE_SEVERITY]; return s ? <StatusBadge label={s.label} className={s.color} /> : row.original.siddet; } },
  { accessorKey: "maliyet", header: "Maliyet", cell: ({ row }) => formatTL(row.original.maliyet) },
  { accessorKey: "durum", header: "Durum", cell: ({ row }) => { const s = DAMAGE_STATUS[row.original.durum as keyof typeof DAMAGE_STATUS]; return s ? <StatusBadge label={s.label} className={s.color} /> : row.original.durum; } },
];

export default function MaintenanceDamagePage() {
  const { data: session } = useSession();
  const role = (session?.user as { role?: string })?.role || "operator";
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<"bakim" | "hasar">("bakim");
  const [mData, setMData] = useState<{ data: MaintenanceRow[]; total: number; page: number; totalPages: number }>({ data: [], total: 0, page: 1, totalPages: 1 });
  const [dData, setDData] = useState<{ data: DamageRow[]; total: number; page: number; totalPages: number }>({ data: [], total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const p = searchParams.toString();
    Promise.all([
      fetch(`/api/bakim?${p}`).then((r) => r.json()),
      fetch(`/api/hasar?${p}`).then((r) => r.json()),
    ]).then(([m, d]) => { setMData(m); setDData(d); setLoading(false); });
  }, [searchParams]);

  return (
    <div>
      <PageHeader title="Bakım & Hasar" breadcrumbs={[{ label: "Anasayfa", href: "/" }, { label: "Bakım & Hasar" }]}>
        {(role === "admin" || role === "manager") && (
          <div className="flex gap-2">
            <Link href="/bakim-hasar/bakim/yeni" className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
              <Plus className="h-4 w-4" /> Yeni Bakım
            </Link>
            <Link href="/bakim-hasar/hasar/yeni" className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted transition-colors">
              <Plus className="h-4 w-4" /> Yeni Hasar
            </Link>
          </div>
        )}
      </PageHeader>

      <div className="flex gap-1 border-b border-border mb-6">
        {(["bakim", "hasar"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${tab === t ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
            {t === "bakim" ? `Bakım Kayıtları (${mData.total})` : `Hasar Kayıtları (${dData.total})`}
          </button>
        ))}
      </div>

      {tab === "bakim" && (
        <DataTable columns={maintenanceCols} data={mData.data} total={mData.total} page={mData.page} totalPages={mData.totalPages} isLoading={loading} searchPlaceholder="Plaka veya açıklama ara..." />
      )}
      {tab === "hasar" && (
        <DataTable columns={damageCols} data={dData.data} total={dData.total} page={dData.page} totalPages={dData.totalPages} isLoading={loading} searchPlaceholder="Plaka veya açıklama ara..." />
      )}

      <StatusLegend groups={
        tab === "bakim"
          ? [{
              title: "Bakım Durumu",
              items: [
                { label: "Devam", color: "bg-yellow-100 text-yellow-800", description: "Bakım/onarım devam ediyor, araç serviste" },
                { label: "Tamamlandı", color: "bg-green-100 text-green-800", description: "Bakım bitti, araç teslime hazır" },
              ],
            }]
          : [
              {
                title: "Hasar Durumu",
                items: Object.values(DAMAGE_STATUS),
              },
              {
                title: "Hasar Şiddeti",
                items: Object.values(DAMAGE_SEVERITY),
              },
            ]
      } />
    </div>
  );
}
