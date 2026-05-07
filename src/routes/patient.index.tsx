import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Flame, ShoppingBag, HeartPulse, Apple, ArrowRight, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/stat-card";
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAuth } from "@/lib/auth-context";
import { getPatientByUserId } from "@/lib/api/patients";
import { getOrdersByPatient, type OrderWithItems } from "@/lib/api/orders";
import { getDietPlanByPatient } from "@/lib/api/diet-plans";
import { getMeals } from "@/lib/api/meals";
import type { Meal } from "@/lib/database.types";

export const Route = createFileRoute("/patient/")({
  component: PatientOverview,
});

const statusVariant = (s: string) => {
  if (s === "delivered") return "bg-green-500/15 text-green-600";
  if (s === "pending") return "bg-muted text-muted-foreground";
  if (s === "rejected") return "bg-red-500/15 text-red-600";
  return "bg-primary/10 text-primary";
};

const statusLabel: Record<string, string> = {
  pending: "Pending", approved: "Approved", preparing: "Preparing",
  packed: "Packed", out_for_delivery: "Out for Delivery", delivered: "Delivered", rejected: "Rejected",
};

function PatientOverview() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [calLimit, setCalLimit] = useState(1800);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      getPatientByUserId(user.id).then(async (patient) => {
        const [patientOrders, dietPlan] = await Promise.all([
          getOrdersByPatient(patient.id),
          getDietPlanByPatient(patient.id),
        ]);
        setOrders(patientOrders);
        if (dietPlan) setCalLimit(dietPlan.calorie_limit);
        return patient;
      }),
      getMeals({ available: true }).then(setMeals),
    ]).catch(() => {}).finally(() => setLoading(false));
  }, [user]);

  const todayOrders = orders.filter((o) => new Date(o.created_at).toDateString() === new Date().toDateString());
  const todayCals = todayOrders.reduce((s, o) => s + (o.total_calories ?? 0), 0);
  const deliveredToday = todayOrders.filter((o) => o.status === "delivered").length;
  const adherence = calLimit > 0 ? Math.min(100, Math.round((todayCals / calLimit) * 100)) : 0;

  // Build weekly chart from real orders
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const weekChart = days.map((day, i) => {
    const dayOrders = orders.filter((o) => new Date(o.created_at).getDay() === i);
    return {
      day,
      calories: dayOrders.reduce((s, o) => s + (o.total_calories ?? 0), 0),
      orders: dayOrders.length,
    };
  });

  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-semibold tracking-tight">Good {new Date().getHours() < 12 ? "morning" : "afternoon"}, {user?.name?.split(" ")[0]}</h1>
        <p className="text-sm text-muted-foreground">Here's your diet and meal activity for today.</p>
      </motion.div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Flame} label="Calories Today" value={`${todayCals} kcal`} delta={`Target: ${calLimit} kcal`} accent />
        <StatCard icon={ShoppingBag} label="Orders Today" value={String(todayOrders.length)} delta={`${deliveredToday} delivered`} />
        <StatCard icon={HeartPulse} label="Diet Adherence" value={`${adherence}%`} delta="Based on today's intake" />
        <StatCard icon={Apple} label="Total Orders" value={String(orders.length)} delta="All time" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="rounded-2xl p-5 lg:col-span-2 border-border/60">
          <div className="text-sm text-muted-foreground mb-1">Weekly Calorie Intake</div>
          <div className="text-xl font-semibold mb-4">This Week</div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weekChart}>
                <defs>
                  <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="oklch(0.55 0.18 245)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="oklch(0.55 0.18 245)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.5 0.02 250 / 0.15)" />
                <XAxis dataKey="day" stroke="currentColor" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="currentColor" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12 }} />
                <Area type="monotone" dataKey="calories" stroke="oklch(0.55 0.18 245)" strokeWidth={2} fill="url(#cg)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="rounded-2xl p-5 border-border/60">
          <div className="flex items-center justify-between mb-4">
            <div className="font-semibold">Available Meals</div>
            <Button variant="ghost" size="sm" asChild><Link to="/patient/meals">View all <ArrowRight className="h-3 w-3 ml-1" /></Link></Button>
          </div>
          <div className="space-y-3">
            {meals.slice(0, 3).map((m) => (
              <div key={m.id} className="flex items-center justify-between rounded-xl bg-muted/50 px-3 py-2.5">
                <div>
                  <div className="text-sm font-medium">{m.name}</div>
                  <div className="text-xs text-muted-foreground">{m.calories} kcal</div>
                </div>
                {m.tag && <Badge variant="secondary" className="text-xs">{m.tag}</Badge>}
              </div>
            ))}
            {meals.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No meals available</p>}
          </div>
        </Card>
      </div>

      <Card className="rounded-2xl border-border/60 overflow-hidden">
        <div className="p-5 border-b border-border/60">
          <div className="font-semibold">Recent Orders</div>
        </div>
        {orders.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted-foreground">No orders yet. <Link to="/patient/meals" className="text-primary hover:underline">Browse meals</Link> to place your first order.</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Meal</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.slice(0, 5).map((o) => (
                <TableRow key={o.id}>
                  <TableCell className="font-mono text-xs">{o.id.slice(0, 8).toUpperCase()}</TableCell>
                  <TableCell>{o.order_items?.[0] && (o.order_items[0] as any).meals?.name || "—"}</TableCell>
                  <TableCell><Badge className={statusVariant(o.status)}>{statusLabel[o.status]}</Badge></TableCell>
                  <TableCell className="text-right text-muted-foreground">{new Date(o.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>
    </div>
  );
}
