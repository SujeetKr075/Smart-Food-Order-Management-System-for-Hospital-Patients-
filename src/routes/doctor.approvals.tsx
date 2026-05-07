import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, XCircle, AlertTriangle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import { getPendingOrders, type OrderWithItems } from "@/lib/api/orders";
import { approveOrder, rejectOrder } from "@/lib/api/approvals";

export const Route = createFileRoute("/doctor/approvals")({
  component: DoctorApprovals,
});

function DoctorApprovals() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [remarks, setRemarks] = useState<Record<string, string>>({});
  const [acting, setActing] = useState<Record<string, boolean>>({});

  useEffect(() => {
    getPendingOrders()
      .then(setOrders)
      .catch(() => toast.error("Failed to load orders"))
      .finally(() => setLoading(false));
  }, []);

  async function act(orderId: string, action: "approved" | "rejected") {
    if (!user) return;
    setActing((a) => ({ ...a, [orderId]: true }));
    try {
      if (action === "approved") await approveOrder(orderId, user.id, remarks[orderId]);
      else await rejectOrder(orderId, user.id, remarks[orderId]);
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      toast.success(`Order ${action}`);
    } catch (err: any) {
      toast.error(err.message ?? "Action failed");
    } finally {
      setActing((a) => ({ ...a, [orderId]: false }));
    }
  }

  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Meal Approval Queue</h1>
        <p className="text-sm text-muted-foreground">Review and approve patient meal orders.</p>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">No pending orders. All caught up!</div>
      ) : (
        <div className="space-y-3">
          <div className="text-sm font-medium text-muted-foreground">Pending ({orders.length})</div>
          {orders.map((o) => {
            const patientName = (o.patients as any)?.profiles?.name ?? "Unknown Patient";
            const ward = (o.patients as any)?.ward ?? "—";
            const mealNames = o.order_items?.map((i) => (i as any).meals?.name).filter(Boolean).join(", ") ?? "—";
            return (
              <Card key={o.id} className="rounded-2xl p-5 border-border/60">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div>
                    <div className="font-semibold">{patientName}</div>
                    <div className="text-sm text-muted-foreground">{mealNames}</div>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="secondary">Ward {ward}</Badge>
                      <Badge variant="secondary">{o.total_calories} kcal</Badge>
                      {o.status === "pending" && (
                        <Badge className="bg-yellow-500/15 text-yellow-600 gap-1"><AlertTriangle className="h-3 w-3" /> Awaiting approval</Badge>
                      )}
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground font-mono shrink-0">
                    {new Date(o.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
                <Textarea
                  placeholder="Add doctor remarks (optional)..."
                  className="mb-3 text-sm"
                  value={remarks[o.id] ?? ""}
                  onChange={(e) => setRemarks((r) => ({ ...r, [o.id]: e.target.value }))}
                />
                <div className="flex gap-2">
                  <Button size="sm" className="gap-1 bg-green-600 hover:bg-green-700" disabled={acting[o.id]} onClick={() => act(o.id, "approved")}>
                    <CheckCircle2 className="h-4 w-4" /> Approve
                  </Button>
                  <Button size="sm" variant="destructive" className="gap-1" disabled={acting[o.id]} onClick={() => act(o.id, "rejected")}>
                    <XCircle className="h-4 w-4" /> Reject
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
