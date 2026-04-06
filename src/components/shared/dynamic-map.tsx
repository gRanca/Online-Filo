"use client";

import dynamic from "next/dynamic";

const VehicleMap = dynamic(() => import("./vehicle-map"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center border border-border rounded-lg bg-muted/30" style={{ height: "400px" }}>
      <span className="text-sm text-muted-foreground">Harita yükleniyor...</span>
    </div>
  ),
});

export default VehicleMap;
