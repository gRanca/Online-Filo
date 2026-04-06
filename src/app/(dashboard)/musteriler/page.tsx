"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Plus, Eye, Pencil, X, Car } from "lucide-react";
import { useSession } from "next-auth/react";

type VehicleInfo = { id: string; plaka: string; marka: string; model: string };

type Customer = {
  id: string;
  tip: string;
  ad: string | null;
  soyad: string | null;
  firmaAdi: string | null;
  tcKimlik: string | null;
  vergiNo: string | null;
  telefon: string;
  email: string | null;
  il: string | null;
  contracts: Array<{
    vehicle: VehicleInfo;
  }>;
};

function VehicleCountButton({ customer }: { customer: Customer }) {
  const [open, setOpen] = useState(false);
  const contracts = customer.contracts;
  if (!contracts || contracts.length === 0) return <span className="text-muted-foreground">-</span>;

  const name = customer.tip === "kurumsal" ? customer.firmaAdi : `${customer.ad || ""} ${customer.soyad || ""}`;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 border border-blue-200 px-3 py-1.5 text-sm font-medium text-blue-700 hover:bg-blue-100 transition-colors"
      >
        <Car className="h-3.5 w-3.5" />
        {contracts.length} Araç
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setOpen(false)}>
          <div
            className="bg-white rounded-xl shadow-2xl border border-border w-full max-w-lg mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <div>
                <h3 className="font-semibold text-lg">{name}</h3>
                <p className="text-sm text-muted-foreground">Aktif kiralanan araçlar</p>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-muted transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Vehicle List */}
            <div className="px-6 py-4 space-y-3 max-h-80 overflow-y-auto">
              {contracts.map((c, i) => (
                <Link
                  key={i}
                  href={`/araclar/${c.vehicle.id}`}
                  className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                  onClick={() => setOpen(false)}
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                    <Car className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <div className="font-mono font-semibold text-sm">{c.vehicle.plaka}</div>
                    <div className="text-xs text-muted-foreground">{c.vehicle.marka} {c.vehicle.model}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

const getColumns = (role: string): ColumnDef<Customer, unknown>[] => [
  {
    id: "isim",
    header: "Ad / Firma",
    cell: ({ row }) =>
      row.original.tip === "kurumsal"
        ? row.original.firmaAdi
        : `${row.original.ad || ""} ${row.original.soyad || ""}`,
  },
  {
    accessorKey: "tip",
    header: "Tip",
    cell: ({ row }) => (
      <StatusBadge
        label={row.original.tip === "kurumsal" ? "Kurumsal" : "Bireysel"}
        className={row.original.tip === "kurumsal" ? "bg-purple-100 text-purple-800" : "bg-blue-100 text-blue-800"}
      />
    ),
  },
  {
    id: "kimlik",
    header: "TC / Vergi No",
    cell: ({ row }) => row.original.tcKimlik || row.original.vergiNo || "-",
  },
  { accessorKey: "telefon", header: "Telefon" },
  { accessorKey: "email", header: "Email", cell: ({ row }) => row.original.email || "-" },
  { accessorKey: "il", header: "İl", cell: ({ row }) => row.original.il || "-" },
  {
    id: "araclar",
    header: "Mevcut Araç(lar)",
    cell: ({ row }) => <VehicleCountButton customer={row.original} />,
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <div className="flex items-center gap-1">
        <Link href={`/musteriler/${row.original.id}`} className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-muted"><Eye className="h-4 w-4 text-muted-foreground" /></Link>
        {(role === "admin" || role === "manager") && (
          <Link href={`/musteriler/${row.original.id}/duzenle`} className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-muted"><Pencil className="h-4 w-4 text-muted-foreground" /></Link>
        )}
      </div>
    ),
  },
];

export default function CustomersPage() {
  const { data: session } = useSession();
  const role = (session?.user as { role?: string })?.role || "operator";
  const columns = getColumns(role);
  const searchParams = useSearchParams();
  const [data, setData] = useState<Customer[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/musteriler?${searchParams}`)
      .then((r) => r.json())
      .then((json) => { setData(json.data); setTotal(json.total); setPage(json.page); setTotalPages(json.totalPages); setLoading(false); });
  }, [searchParams]);

  return (
    <div>
      <PageHeader title="Müşteriler" breadcrumbs={[{ label: "Anasayfa", href: "/" }, { label: "Müşteriler" }]}>
        {(role === "admin" || role === "manager") && (
          <Link href="/musteriler/yeni" className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
            <Plus className="h-4 w-4" /> Yeni Müşteri
          </Link>
        )}
      </PageHeader>
      <DataTable columns={columns} data={data} total={total} page={page} totalPages={totalPages} isLoading={loading} searchPlaceholder="Ad, TC No veya telefon ara..." />
    </div>
  );
}
