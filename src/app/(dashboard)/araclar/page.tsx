"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { VEHICLE_STATUS } from "@/lib/constants";
import { formatTL, formatKm } from "@/lib/format";
import { Plus, Eye, Pencil } from "lucide-react";
import { StatusLegend } from "@/components/shared/status-legend";
import { useSession } from "next-auth/react";

type Vehicle = {
  id: string;
  plaka: string;
  marka: string;
  model: string;
  modelYili: number;
  yakitTipi: string;
  vitesTipi: string;
  km: number;
  durum: string;
  gunlukFiyat: number;
  contracts: Array<{
    customer: { id: string; ad: string | null; soyad: string | null; firmaAdi: string | null; tip: string; tcKimlik: string | null; vergiNo: string | null };
  }>;
};

const getColumns = (role: string): ColumnDef<Vehicle, unknown>[] => [
  {
    accessorKey: "plaka",
    header: "Plaka",
    cell: ({ row }) => (
      <span className="font-mono font-medium">{row.original.plaka}</span>
    ),
  },
  {
    accessorKey: "marka",
    header: "Marka / Model",
    cell: ({ row }) => (
      <span>
        {row.original.marka} {row.original.model}
      </span>
    ),
  },
  { accessorKey: "modelYili", header: "Yıl" },
  { accessorKey: "yakitTipi", header: "Yakıt" },
  { accessorKey: "vitesTipi", header: "Vites" },
  {
    accessorKey: "km",
    header: "Kilometre",
    cell: ({ row }) => formatKm(row.original.km),
  },
  {
    accessorKey: "gunlukFiyat",
    header: "Günlük Fiyat",
    cell: ({ row }) => formatTL(row.original.gunlukFiyat),
  },
  {
    id: "musteri",
    header: "Mevcut Müşteri",
    cell: ({ row }) => {
      const contract = row.original.contracts?.[0];
      if (!contract) return <span className="text-muted-foreground">-</span>;
      const c = contract.customer;
      const name = c.tip === "kurumsal" ? c.firmaAdi : `${c.ad || ""} ${c.soyad || ""}`;
      const kimlik = c.tip === "kurumsal" ? c.vergiNo : c.tcKimlik;
      return (
        <div className="text-sm">
          <div className="font-medium">{name}</div>
          <div className="text-xs text-muted-foreground">{c.tip === "kurumsal" ? "VKN" : "TCKN"}: {kimlik || "-"}</div>
        </div>
      );
    },
  },
  {
    accessorKey: "durum",
    header: "Durum",
    cell: ({ row }) => {
      const s = VEHICLE_STATUS[row.original.durum as keyof typeof VEHICLE_STATUS];
      return s ? <StatusBadge label={s.label} className={s.color} /> : row.original.durum;
    },
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <div className="flex items-center gap-1">
        <Link
          href={`/araclar/${row.original.id}`}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-muted transition-colors"
        >
          <Eye className="h-4 w-4 text-muted-foreground" />
        </Link>
        {(role === "admin" || role === "manager") && (
          <Link
            href={`/araclar/${row.original.id}/duzenle`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-muted transition-colors"
          >
            <Pencil className="h-4 w-4 text-muted-foreground" />
          </Link>
        )}
      </div>
    ),
  },
];

export default function VehiclesPage() {
  const { data: session } = useSession();
  const role = (session?.user as { role?: string })?.role || "operator";
  const columns = getColumns(role);
  const searchParams = useSearchParams();
  const [data, setData] = useState<Vehicle[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const params = new URLSearchParams(searchParams.toString());
      const res = await fetch(`/api/araclar?${params}`);
      const json = await res.json();
      setData(json.data);
      setTotal(json.total);
      setPage(json.page);
      setTotalPages(json.totalPages);
      setLoading(false);
    };
    fetchData();
  }, [searchParams]);

  return (
    <div>
      <PageHeader title="Araçlar" breadcrumbs={[{ label: "Anasayfa", href: "/" }, { label: "Araçlar" }]}>
        {(role === "admin" || role === "manager") && (
          <Link
            href="/araclar/yeni"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Yeni Araç
          </Link>
        )}
      </PageHeader>

      <DataTable
        columns={columns}
        data={data}
        total={total}
        page={page}
        totalPages={totalPages}
        isLoading={loading}
        searchPlaceholder="Plaka, marka veya model ara..."
      />

      <StatusLegend groups={[
        {
          title: "Araç Durumu",
          items: Object.values(VEHICLE_STATUS),
        },
      ]} />
    </div>
  );
}
