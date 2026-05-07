import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Clock, ChefHat, Truck, Star, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import { getOrdersByPatient, subscribeToOrders, type OrderWithItems } from "@/lib/api/orders";
import { getPatientByUserId } from "@/lib/api/patients";

export const Route = createFileRoute("/patient/orders")({
  component: PatientOrders,
});

const timeline = [
  { label: "Pending", icon: Clock },
  { label: "Approved", icon: CheckCircle2 },
  { label: "Preparing", icon: ChefHat },
  { label: "Out for Delivery", icon: Truck },
  { label: "Delivered", icon: Star },
];

const statusIndex: Record<string, number> = {
  pending: 0, approved: 1, preparing: 2, packed: 2, out_for_delivery: 3, delivered: 4,
};

const statusLabel: Record<string, string> = {
  pending: "Pending", approved: "Approved", preparing: "Preparing",
  packed: "Packed", out_for_delivery: "Out for Delivery", delivered: "Delivered", rejected: "Rejected",
};

function PatientOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let channel: ReturnType<typeof subscribeToOrders> | null = null;

    getPatientByUserId(user.id).then((patient) => {
      getOrdersByPatient(patient.id)
        .then(setOrders)
        .catch(() => toast.error("Failed to load orders"))
        .finally(() => setLoading(false));

      // Realtime updates
      channel = subscribeToOrders(patient.id, (updated) => {
        setOrders((prev) => prev.map((o) => o.id === updated.id ? { ...o, ...updated } : o));
        toast.info(`Order status updated: ${statusLabel[updated.status]}`);
      });
    }).catch(() => setLoading(false));

    return () => { channel?.unsubscribe(); };
  }, [user]);

  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">My Orders</h1>
        <p className="text-sm text-muted-foreground">Track your meal orders in real-time.</p>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">No orders yet. Browse meals to place your first order.</div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => {
            const step = statusIndex[o.status] ?? 0;
            const mealNames = o.order_items?.map((i) => i.meals?.name).filter(Boolean).join(", ") ?? "—";
            return (
              <Card key={o.id} className="rounded-2xl p-5 border-border/60">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="font-semibold">{mealNames}</div>
                    <div className="text-xs text-muted-foreground font-mono mt-0.5">
                      {o.id.slice(0, 8).toUpperCase()} · {new Date(o.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </div>
                  </div>
                  <Badge className={o.status === "delivered" ? "bg-green-500/15 text-green-600" : o.status === "rejected" ? "bg-red-500/15 text-red-600" : "bg-primary/10 text-primary"}>
                    {statusLabel[o.status]}
                  </Badge>
                </div>

                <div className="flex items-center gap-0">
                  {timeline.map((t, i) => (
                    <div key={t.label} className="flex items-center flex-1 last:flex-none">
                      <div className={`flex flex-col items-center gap-1 ${i <= step ? "text-primary" : "text-muted-foreground/40"}`}>
                        <div className={`h-7 w-7 rounded-full grid place-items-center border-2 ${i <= step ? "border-primary bg-primary/10" : "border-muted"}`}>
                          <t.icon className="h-3.5 w-3.5" />
                        </div>
                        <span className="text-[10px] hidden sm:block">{t.label}</span>
                      </div>
                      {i < timeline.length - 1 && <div className={`flex-1 h-0.5 mx-1 ${i < step ? "bg-primary" : "bg-muted"}`} />}
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
                  <span>{o.total_calories} kcal · ${o.total_price?.toFixed(2)}</span>
                  <Button variant="outline" size="sm" onClick={() => toast.info("Reorder coming soon")}>Reorder</Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
