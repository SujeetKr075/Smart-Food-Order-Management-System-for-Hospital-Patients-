import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ShoppingBag, Clock, ChefHat, AlertTriangle, Loader2 } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getAllOrders, type OrderWithItems } from "@/lib/api/orders";
import { toast } from "sonner";

export const Route = createFileRoute("/kitchen/")({
  component: KitchenOverview,
});

const statusLabel: Record<string, string> = {
  pending: "Pending", approved: "Approved", preparing: "Preparing",
  packed: "Packed", out_for_delivery: "Out for Delivery", delivered: "Delivered", rejected: "Rejected",
};

const statusColor = (s: string) => {
  if (s === "delivered") return "bg-green-500/15 text-green-600";
  if (s === "preparing" || s === "packed") return "bg-orange-500/15 text-orange-600";
  if (s === "out_for_delivery") return "bg-blue-500/15 text-blue-600";
  if (s === "rejected") return "bg-red-500/15 text-red-600";
  return "bg-muted text-muted-foreground";
};

function KitchenOverview() {
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllOrders()
      .then(setOrders)
      .catch(() => toast.error("Failed to load orders"))
      .finally(() => setLoading(false));
  }, []);

  const active = orders.filter((o) => !["delivered", "rejected"].includes(o.status)).length;
  const pending = orders.filter((o) => o.status === "pending").length;
  const preparing = orders.filter((o) => ["preparing", "packed"].includes(o.status)).length;
  const today = orders.filter((o) => new Date(o.created_at).toDateString() === new Date().toDateString());

  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-semibold tracking-tight">Kitchen Overview</h1>
        <p className="text-sm text-muted-foreground">Live status of all meal orders and preparation.</p>
      </motion.div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={ShoppingBag} label="Active Orders" value={String(active)} delta="Needs prep" accent />
        <StatCard icon={Clock} label="Pending Approval" value={String(pending)} delta="Awaiting doctor" />
        <StatCard icon={ChefHat} label="Preparing" value={String(preparing)} delta="In progress" />
        <StatCard icon={AlertTriangle} label="Today's Orders" value={String(today.length)} delta="Total today" />
      </div>

      <Card className="rounded-2xl border-border/60 overflow-hidden">
        <div className="p-5 border-b border-border/60 font-semibold">Live Order Queue</div>
        {orders.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted-foreground">No orders yet.</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Meal</TableHead>
                <TableHead>Ward</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.slice(0, 10).map((o) => {
                const patientName = (o.patients as any)?.profiles?.name ?? "—";
                const ward = (o.patients as any)?.ward ?? "—";
                const mealName = o.order_items?.[0] && (o.order_items[0] as any).meals?.name || "—";
                return (
                  <TableRow key={o.id}>
                    <TableCell className="font-mono text-xs">{o.id.slice(0, 8).toUpperCase()}</TableCell>
                    <TableCell className="font-medium">{patientName}</TableCell>
                    <TableCell>{mealName}</TableCell>
                    <TableCell className="text-muted-foreground">{ward}</TableCell>
                    <TableCell><Badge className={statusColor(o.status)}>{statusLabel[o.status]}</Badge></TableCell>
                    <TableCell className="text-right text-muted-foreground">{new Date(o.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </Card>
    </div>
  );
}
