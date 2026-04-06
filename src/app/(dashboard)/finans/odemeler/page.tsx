"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { PAYMENT_METHODS, PAYMENT_TYPES } from "@/lib/constants";
import { formatTL, formatDate } from "@/lib/format";

type PaymentRow = {
  id: string;
  tip: string;
  tutar: number;
  odemeYontemi: string;
  odemeTarihi: string;
  aciklama: string | null;
  makbuzNo: string | null;
  customer: { ad: string | null; soyad: string | null; firmaAdi: string | null; tip: string };
  contract: { sozlesmeNo: string } | null;
};

const columns: ColumnDef<PaymentRow, unknown>[] = [
  { accessorKey: "odemeTarihi", header: "Tarih", cell: ({ row }) => formatDate(row.original.odemeTarihi) },
  {
    id: "musteri", header: "Müşteri",
    cell: ({ row }) => {
      const c = row.original.customer;
      return c.tip === "kurumsal" ? c.firmaAdi : `${c.ad} ${c.soyad}`;
    },
  },
  { id: "sozlesme", header: "Sözleşme", cell: ({ row }) => row.original.contract?.sozlesmeNo || "-" },
  { accessorKey: "tip", header: "Tip", cell: ({ row }) => PAYMENT_TYPES.find((t) => t.value === row.original.tip)?.label || row.original.tip },
  { accessorKey: "odemeYontemi", header: "Yöntem", cell: ({ row }) => PAYMENT_METHODS.find((m) => m.value === row.original.odemeYontemi)?.label || row.original.odemeYontemi },
  { accessorKey: "tutar", header: "Tutar", cell: ({ row }) => <span className="font-medium text-green-600">{formatTL(row.original.tutar)}</span> },
  { accessorKey: "makbuzNo", header: "Makbuz No", cell: ({ row }) => row.original.makbuzNo || "-" },
];

export default function PaymentsPage() {
  const searchParams = useSearchParams();
  const [data, setData] = useState<PaymentRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/finans/odemeler?${searchParams}`)
      .then((r) => r.json())
      .then((json) => { setData(json.data); setTotal(json.total); setPage(json.page); setTotalPages(json.totalPages); setLoading(false); });
  }, [searchParams]);

  return (
    <div>
      <PageHeader title="Ödemeler" breadcrumbs={[{ label: "Anasayfa", href: "/" }, { label: "Finans", href: "/finans" }, { label: "Ödemeler" }]} />
      <DataTable columns={columns} data={data} total={total} page={page} totalPages={totalPages} isLoading={loading} searchPlaceholder="Müşteri veya makbuz no ara..." />
    </div>
  );
}
