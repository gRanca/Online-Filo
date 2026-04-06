"use client";

import { StatusBadge } from "./status-badge";

type LegendGroup = {
  title: string;
  items: Array<{ label: string; color: string; description: string }>;
};

export function StatusLegend({ groups }: { groups: LegendGroup[] }) {
  return (
    <div className="mt-8 rounded-lg border border-dashed border-border bg-muted/30 p-4">
      <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
        Durum Kodları Rehberi
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {groups.map((group) => (
          <div key={group.title}>
            <div className="text-sm font-medium mb-2">{group.title}</div>
            <div className="space-y-1.5">
              {group.items.map((item) => (
                <div key={item.label} className="flex items-center gap-2 text-xs">
                  <StatusBadge label={item.label} className={item.color} />
                  <span className="text-muted-foreground">{item.description}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
