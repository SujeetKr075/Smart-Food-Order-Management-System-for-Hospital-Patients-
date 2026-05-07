import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Download } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/reports")({
  component: AdminReports,
});

const reports = [
  { name: "Monthly Orders Report", desc: "All orders for the current month", type: "Orders", date: "Jul 2025" },
  { name: "Patient Diet Compliance", desc: "Adherence stats per patient", type: "Clinical", date: "Jul 2025" },
  { name: "Revenue Summary", desc: "Revenue breakdown by hospital", type: "Finance", date: "Jul 2025" },
  { name: "Kitchen Performance", desc: "Prep times and efficiency scores", type: "Operations", date: "Jul 2025" },
  { name: "Feedback & Complaints", desc: "All patient feedback this month", type: "Quality", date: "Jul 2025" },
];

function AdminReports() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Reports Management</h1>
        <p className="text-sm text-muted-foreground">Generate and download platform reports.</p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {reports.map((r) => (
          <Card key={r.name} className="rounded-2xl p-5 border-border/60">
            <div className="flex items-start gap-3 mb-4">
              <div className="h-10 w-10 rounded-xl bg-primary/10 grid place-items-center shrink-0">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <div>
                <div className="font-semibold text-sm">{r.name}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{r.desc}</div>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <Badge variant="secondary">{r.type}</Badge>
              <Button variant="outline" size="sm" className="gap-1" onClick={() => toast.success(`${r.name} downloaded`)}>
                <Download className="h-3.5 w-3.5" /> {r.date}
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
