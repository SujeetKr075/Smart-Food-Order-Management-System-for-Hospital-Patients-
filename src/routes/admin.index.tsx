import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Users, ShoppingBag, Building2, TrendingUp, Loader2 } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getAllOrders, type OrderWithItems } from "@/lib/api/orders";
import { getOrdersPerDay, getUserCounts } from "@/lib/api/analytics";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/")({
  component: AdminOverview,
});

const statusColor = (s: string) => s === "delivered" ? "bg-green-500/15 text-green-600" : "bg-primary/10 text-primary";
const statusLabel: Record<string, string> = {
  pending: "Pending", approved: "Approved", preparing: "Preparing",
  packed: "Packed", out_for_delivery: "Out for Delivery", delivered: "Delivered", rejected: "Rejected",
};

function AdminOverview() {
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [userCounts, setUserCounts] = useState({ total: 0, patients: 0, doctors: 0, kitchen: 0, admins: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getAllOrders().then(setOrders),
      getOrdersPerDay().then(setChartData),
      getUserCounts().then(setUserCounts),
    ]).catch(() => toast.error("Failed to load data"))
      .finally(() => setLoading(false));
  }, []);

  const activeOrders = orders.filter((o) => !["delivered", "rejected"].includes(o.status)).length;
  const revenue = orders.filter((o) => o.status === "delivered").reduce((s, o) => s + (o.total_price ?? 0), 0);

  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-semibold tracking-tight">System Overview</h1>
        <p className="text-sm text-muted-foreground">Complete platform health and activity at a glance.</p>
      </motion.div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Total Users" value={String(userCounts.total)} delta={`${userCounts.patients} patients · ${userCounts.doctors} doctors`} accent />
        <StatCard icon={ShoppingBag} label="Active Orders" value={String(activeOrders)} delta="In progress" />
        <StatCard icon={TrendingUp} label="Revenue" value={`$${revenue.toFixed(2)}`} delta="From delivered orders" />
        <StatCard icon={Building2} label="Total Orders" value={String(orders.length)} delta="All time" />
      </div>

      <Card className="rounded-2xl p-5 border-border/60">
        <div className="font-semibold mb-1">Orders This Week</div>
        <div className="text-sm text-muted-foreground mb-4">Platform-wide order volume</div>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="adg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="oklch(0.6 0.18 290)" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="oklch(0.6 0.18 290)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.5 0.02 250 / 0.15)" />
              <XAxis dataKey="day" stroke="currentColor" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="currentColor" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12 }} />
              <Area type="monotone" dataKey="orders" stroke="oklch(0.6 0.18 290)" strokeWidth={2} fill="url(#adg)" />
              <Area type="monotone" dataKey="completed" stroke="oklch(0.7 0.15 165)" strokeWidth={2} fill="none" strokeDasharray="4 2" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card className="rounded-2xl border-border/60 overflow-hidden">
        <div className="p-5 border-b border-border/60 font-semibold">Recent Platform Activity</div>
        {orders.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted-foreground">No orders yet.</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Meal</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.slice(0, 8).map((o) => {
                const patientName = (o.patients as any)?.profiles?.name ?? "—";
                const mealName = o.order_items?.[0] && (o.order_items[0] as any).meals?.name || "—";
                return (
                  <TableRow key={o.id}>
                    <TableCell className="font-mono text-xs">{o.id.slice(0, 8).toUpperCase()}</TableCell>
                    <TableCell className="font-medium">{patientName}</TableCell>
                    <TableCell>{mealName}</TableCell>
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
