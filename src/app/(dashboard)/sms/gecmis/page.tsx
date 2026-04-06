"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { StatusLegend } from "@/components/shared/status-legend";
import { SMS_STATUS } from "@/lib/constants";
import { formatDate } from "@/lib/format";

type SmsLogRow = {
  id: string;
  telefon: string;
  mesaj: string;
  durum: string;
  tip: string;
  createdAt: string;
  customer: { ad: string | null; soyad: string | null; firmaAdi: string | null; tip: string } | null;
  template: { ad: string } | null;
};

const columns: ColumnDef<SmsLogRow, unknown>[] = [
  { accessorKey: "createdAt", header: "Tarih", cell: ({ row }) => formatDate(row.original.createdAt) },
  {
    id: "musteri",
    header: "Müşteri",
    cell: ({ row }) => {
      const c = row.original.customer;
      if (!c) return "-";
      return c.tip === "kurumsal" ? c.firmaAdi : `${c.ad} ${c.soyad}`;
    },
  },
  { accessorKey: "telefon", header: "Telefon", cell: ({ row }) => <span className="font-mono text-xs">{row.original.telefon}</span> },
  { accessorKey: "mesaj", header: "Mesaj", cell: ({ row }) => <span className="max-w-xs truncate block text-xs">{row.original.mesaj}</span> },
  {
    id: "sablon",
    header: "Şablon",
    cell: ({ row }) => row.original.template?.ad || <span className="text-muted-foreground">-</span>,
  },
  {
    accessorKey: "tip",
    header: "Tip",
    cell: ({ row }) => (
      <StatusBadge
        label={row.original.tip === "manuel" ? "Manuel" : row.original.tip === "otomatik" ? "Otomatik" : "Toplu"}
        className={row.original.tip === "otomatik" ? "bg-purple-100 text-purple-800" : row.original.tip === "toplu" ? "bg-blue-100 text-blue-800" : "bg-gray-100 text-gray-800"}
      />
    ),
  },
  {
    accessorKey: "durum",
    header: "Durum",
    cell: ({ row }) => {
      const s = SMS_STATUS[row.original.durum as keyof typeof SMS_STATUS];
      return s ? <StatusBadge label={s.label} className={s.color} /> : row.original.durum;
    },
  },
];

export default function SmsHistoryPage() {
  const searchParams = useSearchParams();
  const [data, setData] = useState<SmsLogRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/sms/gecmis?${searchParams}`)
      .then((r) => r.json())
      .then((json) => { setData(json.data); setTotal(json.total); setPage(json.page); setTotalPages(json.totalPages); setLoading(false); });
  }, [searchParams]);

  return (
    <div>
      <PageHeader title="SMS Geçmişi" breadcrumbs={[{ label: "SMS", href: "/sms" }, { label: "Geçmiş" }]} />
      <DataTable columns={columns} data={data} total={total} page={page} totalPages={totalPages} isLoading={loading} searchPlaceholder="Telefon veya mesaj ara..." />
      <StatusLegend groups={[
        { title: "SMS Durumu", items: Object.values(SMS_STATUS) },
        {
          title: "Gönderim Tipi",
          items: [
            { label: "Manuel", color: "bg-gray-100 text-gray-800", description: "Tek tek elle gönderilmiş SMS" },
            { label: "Otomatik", color: "bg-purple-100 text-purple-800", description: "Otomatik kural tarafından tetiklenmiş" },
            { label: "Toplu", color: "bg-blue-100 text-blue-800", description: "Birden fazla müşteriye aynı anda gönderilmiş" },
          ],
        },
      ]} />
    </div>
  );
}
