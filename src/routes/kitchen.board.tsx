import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { getAllOrders, updateOrderStatus, type OrderWithItems } from "@/lib/api/orders";
import type { OrderStatus } from "@/lib/database.types";

export const Route = createFileRoute("/kitchen/board")({
  component: KitchenBoard,
});

type KanbanCol = "approved" | "preparing" | "packed" | "out_for_delivery" | "delivered";

const columns: { key: KanbanCol; label: string; color: string; badge: string }[] = [
  { key: "approved",         label: "Approved",         color: "bg-yellow-500/10",  badge: "bg-yellow-500/15 text-yellow-600" },
  { key: "preparing",        label: "Preparing",        color: "bg-orange-500/10",  badge: "bg-orange-500/15 text-orange-600" },
  { key: "packed",           label: "Packed",           color: "bg-blue-500/10",    badge: "bg-blue-500/15 text-blue-600" },
  { key: "out_for_delivery", label: "Out for Delivery", color: "bg-purple-500/10",  badge: "bg-purple-500/15 text-purple-600" },
  { key: "delivered",        label: "Delivered",        color: "bg-green-500/10",   badge: "bg-green-500/15 text-green-600" },
];

const nextStatus: Record<KanbanCol, KanbanCol | null> = {
  approved: "preparing", preparing: "packed", packed: "out_for_delivery", out_for_delivery: "delivered", delivered: null,
};

function KitchenBoard() {
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [advancing, setAdvancing] = useState<Record<string, boolean>>({});

  useEffect(() => {
    getAllOrders()
      .then((all) => setOrders(all.filter((o) => o.status !== "pending" && o.status !== "rejected")))
      .catch(() => toast.error("Failed to load orders"))
      .finally(() => setLoading(false));
  }, []);

  async function advance(order: OrderWithItems, col: KanbanCol) {
    const next = nextStatus[col];
    if (!next) return;
    setAdvancing((a) => ({ ...a, [order.id]: true }));
    try {
      await updateOrderStatus(order.id, next as OrderStatus);
      setOrders((prev) => prev.map((o) => o.id === order.id ? { ...o, status: next } : o));
      toast.success(`${order.id.slice(0, 8).toUpperCase()} → ${next.replace(/_/g, " ")}`);
    } catch {
      toast.error("Failed to update order");
    } finally {
      setAdvancing((a) => ({ ...a, [order.id]: false }));
    }
  }

  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Meal Preparation Board</h1>
        <p className="text-sm text-muted-foreground">Kanban-style workflow for kitchen staff.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {columns.map((col) => {
          const colOrders = orders.filter((o) => o.status === col.key);
          return (
            <div key={col.key} className={`rounded-2xl p-3 ${col.color}`}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wide">{col.label}</span>
                <Badge className={col.badge}>{colOrders.length}</Badge>
              </div>
              <div className="space-y-2">
                {colOrders.length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-3">Empty</p>
                )}
                {colOrders.map((order) => {
                  const patientName = (order.patients as any)?.profiles?.name ?? "—";
                  const mealName = order.order_items?.[0] && (order.order_items[0] as any).meals?.name || "—";
                  return (
                    <Card key={order.id} className="rounded-xl p-3 border-border/60 bg-background">
                      <div className="text-xs font-mono text-muted-foreground">{order.id.slice(0, 8).toUpperCase()}</div>
                      <div className="text-sm font-medium mt-0.5 leading-tight">{mealName}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{patientName}</div>
                      {col.key !== "delivered" && (
                        <Button
                          variant="ghost" size="sm"
                          className="w-full mt-2 h-7 text-xs gap-1"
                          disabled={advancing[order.id]}
                          onClick={() => advance(order, col.key)}
                        >
                          {advancing[order.id] ? "..." : <><span>Next</span><ArrowRight className="h-3 w-3" /></>}
                        </Button>
                      )}
                    </Card>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
