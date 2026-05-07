import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatCard({
  icon: Icon, label, value, delta, accent = false,
}: { icon: LucideIcon; label: string; value: string; delta?: string; accent?: boolean }) {
  return (
    <Card className={cn("rounded-2xl p-5 border-border/60 shadow-[var(--shadow-soft)]")}>
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">{label}</div>
        <div className={cn("h-9 w-9 rounded-xl grid place-items-center", accent ? "bg-[image:var(--gradient-hero)] text-primary-foreground" : "bg-primary/10 text-primary")}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <div className="mt-3 text-2xl font-semibold tracking-tight">{value}</div>
      {delta && <div className="mt-1 text-xs text-[oklch(var(--accent))]">{delta}</div>}
    </Card>
  );
}