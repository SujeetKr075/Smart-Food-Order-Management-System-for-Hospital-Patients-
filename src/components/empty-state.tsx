import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

export function EmptyState({ icon: Icon, title, desc, action }: {
  icon: LucideIcon; title: string; desc?: string; action?: React.ReactNode;
}) {
  return (
    <Card className="rounded-2xl border-dashed border-border/60 p-10 text-center">
      <div className="mx-auto h-12 w-12 rounded-2xl grid place-items-center bg-muted text-muted-foreground">
        <Icon className="h-5 w-5" />
      </div>
      <div className="mt-4 font-semibold">{title}</div>
      {desc && <div className="text-sm text-muted-foreground mt-1">{desc}</div>}
      {action && <div className="mt-5">{action}</div>}
    </Card>
  );
}
