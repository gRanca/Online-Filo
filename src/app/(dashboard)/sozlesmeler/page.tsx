"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { CONTRACT_STATUS } from "@/lib/constants";
import { formatTL, formatDate } from "@/lib/format";
import { Plus, Eye } from "lucide-react";
import { StatusLegend } from "@/components/shared/status-legend";
import { useSession } from "next-auth/react";

type ContractRow = {
  id: string;
  sozlesmeNo: string;
  durum: string;
  baslangicTarihi: string;
  bitisTarihi: string;
  gunlukFiyat: number;
  toplamTutar: number;
  vehicle: { plaka: string; marka: string; model: string };
  customer: { ad: string | null; soyad: string | null; firmaAdi: string | null; tip: string };
};

const columns: ColumnDef<ContractRow, unknown>[] = [
  {
    accessorKey: "sozlesmeNo",
    header: "Sözleşme No",
    cell: ({ row }) => (
      <Link href={`/sozlesmeler/${row.original.id}`} className="text-primary hover:underline font-medium">
        {row.original.sozlesmeNo}
      </Link>
    ),
  },
  {
    id: "musteri",
    header: "Müşteri",
    cell: ({ row }) => {
      const c = row.original.customer;
      return c.tip === "kurumsal" ? c.firmaAdi : `${c.ad} ${c.soyad}`;
    },
  },
  {
    id: "arac",
    header: "Araç",
    cell: ({ row }) => `${row.original.vehicle.plaka} - ${row.original.vehicle.marka} ${row.original.vehicle.model}`,
  },
  { accessorKey: "baslangicTarihi", header: "Başlangıç", cell: ({ row }) => formatDate(row.original.baslangicTarihi) },
  { accessorKey: "bitisTarihi", header: "Bitiş", cell: ({ row }) => formatDate(row.original.bitisTarihi) },
  { accessorKey: "toplamTutar", header: "Tutar", cell: ({ row }) => formatTL(row.original.toplamTutar) },
  {
    accessorKey: "durum",
    header: "Durum",
    cell: ({ row }) => {
      const s = CONTRACT_STATUS[row.original.durum as keyof typeof CONTRACT_STATUS];
      return s ? <StatusBadge label={s.label} className={s.color} /> : row.original.durum;
    },
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <Link href={`/sozlesmeler/${row.original.id}`} className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-muted">
        <Eye className="h-4 w-4 text-muted-foreground" />
      </Link>
    ),
  },
];

export default function ContractsPage() {
  const { data: session } = useSession();
  const role = (session?.user as { role?: string })?.role || "operator";
  const searchParams = useSearchParams();
  const [data, setData] = useState<ContractRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/sozlesmeler?${searchParams}`)
      .then((r) => r.json())
      .then((json) => { setData(json.data); setTotal(json.total); setPage(json.page); setTotalPages(json.totalPages); setLoading(false); });
  }, [searchParams]);

  return (
    <div>
      <PageHeader title="Sözleşmeler" breadcrumbs={[{ label: "Anasayfa", href: "/" }, { label: "Sözleşmeler" }]}>
        {(role === "admin" || role === "manager") && (
          <Link href="/sozlesmeler/yeni" className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
            <Plus className="h-4 w-4" /> Yeni Sözleşme
          </Link>
        )}
      </PageHeader>
      <DataTable columns={columns} data={data} total={total} page={page} totalPages={totalPages} isLoading={loading} searchPlaceholder="Sözleşme no, plaka veya müşteri ara..." />

      <StatusLegend groups={[
        {
          title: "Sözleşme Durumu",
          items: Object.values(CONTRACT_STATUS),
        },
      ]} />
    </div>
  );
}
