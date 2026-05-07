import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChefHat, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { getPendingOrders, updateOrderStatus, subscribeToNewOrders, type OrderWithItems } from "@/lib/api/orders";

export const Route = createFileRoute("/kitchen/orders")({
  component: KitchenOrders,
});

const dietColors: Record<string, string> = {
  Diabetic: "bg-blue-500/15 text-blue-600",
  Renal: "bg-purple-500/15 text-purple-600",
  Cardiac: "bg-red-500/15 text-red-600",
  Pediatric: "bg-green-500/15 text-green-600",
};

function KitchenOrders() {
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState<Record<string, boolean>>({});

  useEffect(() => {
    getPendingOrders()
      .then(setOrders)
      .catch(() => toast.error("Failed to load orders"))
      .finally(() => setLoading(false));

    const channel = subscribeToNewOrders((newOrder) => {
      toast.info("New order received!");
      getPendingOrders().then(setOrders).catch(() => {});
    });

    return () => { channel.unsubscribe(); };
  }, []);

  async function startPrep(orderId: string) {
    setActing((a) => ({ ...a, [orderId]: true }));
    try {
      await updateOrderStatus(orderId, "preparing");
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      toast.success("Order moved to preparation");
    } catch {
      toast.error("Failed to update order");
    } finally {
      setActing((a) => ({ ...a, [orderId]: false }));
    }
  }

  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Incoming Orders</h1>
        <p className="text-sm text-muted-foreground">Live approved orders ready for preparation.</p>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">No pending orders right now.</div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {orders.map((o) => {
            const patientName = (o.patients as any)?.profiles?.name ?? "Unknown";
            const ward = (o.patients as any)?.ward ?? "—";
            const bed = (o.patients as any)?.bed ?? "—";
            const mealNames = o.order_items?.map((i) => (i as any).meals?.name).filter(Boolean).join(", ") ?? "—";
            return (
              <Card key={o.id} className="rounded-2xl p-5 border-border/60">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="font-semibold text-sm">{patientName}</div>
                    <div className="text-xs text-muted-foreground">Ward {ward} · Bed {bed}</div>
                  </div>
                  <span className="text-xs font-mono text-muted-foreground">{o.id.slice(0, 8).toUpperCase()}</span>
                </div>
                <div className="rounded-xl bg-muted/50 px-3 py-2 mb-3">
                  <div className="text-sm font-medium">{mealNames}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{o.total_calories} kcal · ${o.total_price?.toFixed(2)}</div>
                </div>
                <div className="flex items-center justify-between">
                  <Badge className="bg-yellow-500/15 text-yellow-600">Approved</Badge>
                  <Button size="sm" className="gap-1 ml-auto" disabled={acting[o.id]} onClick={() => startPrep(o.id)}>
                    <ChefHat className="h-3.5 w-3.5" /> {acting[o.id] ? "Starting..." : "Start Prep"}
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
