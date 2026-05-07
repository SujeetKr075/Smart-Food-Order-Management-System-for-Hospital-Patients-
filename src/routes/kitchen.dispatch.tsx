import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Truck, User, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { getAllOrders, updateOrderStatus, type OrderWithItems } from "@/lib/api/orders";

export const Route = createFileRoute("/kitchen/dispatch")({
  component: KitchenDispatch,
});

const staff = ["Ravi Kumar", "Priya Singh", "Amit Verma", "Neha Joshi"];

function KitchenDispatch() {
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [assigned, setAssigned] = useState<Record<string, string>>({});
  const [dispatching, setDispatching] = useState<Record<string, boolean>>({});

  useEffect(() => {
    getAllOrders()
      .then((all) => setOrders(all.filter((o) => o.status === "packed")))
      .catch(() => toast.error("Failed to load orders"))
      .finally(() => setLoading(false));
  }, []);

  async function handleDispatch(orderId: string) {
    setDispatching((d) => ({ ...d, [orderId]: true }));
    try {
      await updateOrderStatus(orderId, "out_for_delivery");
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      toast.success(`Order dispatched with ${assigned[orderId]}`);
    } catch {
      toast.error("Failed to dispatch order");
    } finally {
      setDispatching((d) => ({ ...d, [orderId]: false }));
    }
  }

  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Delivery Dispatch</h1>
        <p className="text-sm text-muted-foreground">Assign delivery staff and dispatch packed orders.</p>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">No packed orders ready for dispatch.</div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {orders.map((o) => {
            const patientName = (o.patients as any)?.profiles?.name ?? "Unknown";
            const ward = (o.patients as any)?.ward ?? "—";
            const bed = (o.patients as any)?.bed ?? "—";
            const mealName = o.order_items?.[0] && (o.order_items[0] as any).meals?.name || "—";
            return (
              <Card key={o.id} className="rounded-2xl p-5 border-border/60">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="font-semibold text-sm">{mealName}</div>
                    <div className="text-xs text-muted-foreground">{patientName} · Ward {ward} · Bed {bed}</div>
                  </div>
                  <Badge className="bg-blue-500/15 text-blue-600">Packed</Badge>
                </div>

                <div className="space-y-2 mb-3">
                  <div className="text-xs text-muted-foreground">Assign Delivery Staff</div>
                  <select
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                    value={assigned[o.id] ?? ""}
                    onChange={(e) => setAssigned((a) => ({ ...a, [o.id]: e.target.value }))}
                  >
                    <option value="">Select staff...</option>
                    {staff.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                {assigned[o.id] && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
                    <User className="h-3.5 w-3.5" /> Assigned to {assigned[o.id]}
                  </div>
                )}

                <Button
                  size="sm"
                  className="w-full gap-1"
                  disabled={!assigned[o.id] || dispatching[o.id]}
                  onClick={() => handleDispatch(o.id)}
                >
                  <Truck className="h-3.5 w-3.5" />
                  {dispatching[o.id] ? "Dispatching..." : "Dispatch"}
                </Button>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
