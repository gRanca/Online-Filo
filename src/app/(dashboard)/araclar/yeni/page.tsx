"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { PageHeader } from "@/components/layout/page-header";
import { VehicleForm } from "@/components/forms/vehicle-form";

export default function NewVehiclePage() {
  const { data: session } = useSession();
  const role = (session?.user as { role?: string })?.role || "operator";
  const router = useRouter();

  useEffect(() => {
    if (role === "operator") {
      router.push("/araclar");
    }
  }, [role, router]);

  if (role === "operator") return null;

  return (
    <div>
      <PageHeader
        title="Yeni Araç Ekle"
        breadcrumbs={[
          { label: "Anasayfa", href: "/" },
          { label: "Araçlar", href: "/araclar" },
          { label: "Yeni Araç" },
        ]}
      />
      <VehicleForm />
    </div>
  );
}
