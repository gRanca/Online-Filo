"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { PageHeader } from "@/components/layout/page-header";
import { VehicleForm } from "@/components/forms/vehicle-form";
import { LoadingSpinner } from "@/components/shared/loading-spinner";

export default function EditVehiclePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: session } = useSession();
  const role = (session?.user as { role?: string })?.role || "operator";
  const router = useRouter();
  const [vehicle, setVehicle] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (role === "operator") {
      router.push(`/araclar/${id}`);
    }
  }, [role, router, id]);

  useEffect(() => {
    fetch(`/api/araclar/${id}`)
      .then((r) => r.json())
      .then((d) => { setVehicle(d); setLoading(false); });
  }, [id]);

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner /></div>;
  if (!vehicle) return <div className="text-center py-20 text-muted-foreground">Araç bulunamadı</div>;
  if (role === "operator") return null;

  return (
    <div>
      <PageHeader
        title={`${vehicle.plaka} - Düzenle`}
        breadcrumbs={[
          { label: "Anasayfa", href: "/" },
          { label: "Araçlar", href: "/araclar" },
          { label: vehicle.plaka as string, href: `/araclar/${id}` },
          { label: "Düzenle" },
        ]}
      />
      <VehicleForm initialData={vehicle as never} isEdit />
    </div>
  );
}
