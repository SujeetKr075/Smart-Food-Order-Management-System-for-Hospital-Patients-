import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, Legend, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { getOrdersPerDay, getMealPopularity } from "@/lib/api/analytics";
import { getAllOrders } from "@/lib/api/orders";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/analytics")({
  component: AdminAnalytics,
});

const COLORS = ["oklch(0.55 0.18 245)", "oklch(0.7 0.15 165)", "oklch(0.7 0.16 230)", "oklch(0.8 0.18 85)", "oklch(0.65 0.2 25)"];

function AdminAnalytics() {
  const [ordersPerDay, setOrdersPerDay] = useState<any[]>([]);
  const [mealPop, setMealPop] = useState<any[]>([]);
  const [revenueData, setRevenueData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getOrdersPerDay().then(setOrdersPerDay),
      getMealPopularity().then(setMealPop),
      getAllOrders().then((orders) => {
        const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        const grouped: Record<string, number> = {};
        orders.filter((o) => o.status === "delivered").forEach((o) => {
          const day = days[new Date(o.created_at).getDay()];
          grouped[day] = (grouped[day] ?? 0) + (o.total_price ?? 0);
        });
        setRevenueData(days.map((day) => ({ day, rev: grouped[day] ?? 0 })));
      }),
    ]).catch(() => toast.error("Failed to load analytics"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Analytics Dashboard</h1>
        <p className="text-sm text-muted-foreground">Orders, revenue, meal popularity and diet compliance.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="rounded-2xl p-5 border-border/60">
          <div className="font-semibold mb-1">Orders Per Day</div>
          <div className="text-sm text-muted-foreground mb-4">This week</div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ordersPerDay}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.5 0.02 250 / 0.15)" />
                <XAxis dataKey="day" stroke="currentColor" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="currentColor" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12 }} />
                <Bar dataKey="orders" fill="oklch(0.6 0.18 290)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="rounded-2xl p-5 border-border/60">
          <div className="font-semibold mb-1">Revenue Trend</div>
          <div className="text-sm text-muted-foreground mb-4">Daily revenue from delivered orders</div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="rg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="oklch(0.7 0.15 165)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="oklch(0.7 0.15 165)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.5 0.02 250 / 0.15)" />
                <XAxis dataKey="day" stroke="currentColor" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="currentColor" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12 }} />
                <Area type="monotone" dataKey="rev" stroke="oklch(0.7 0.15 165)" strokeWidth={2} fill="url(#rg)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="rounded-2xl p-5 border-border/60">
          <div className="font-semibold mb-1">Meal Popularity</div>
          <div className="text-sm text-muted-foreground mb-4">By diet category ordered</div>
          <div className="h-52">
            {mealPop.length === 0 ? (
              <div className="flex items-center justify-center h-full text-sm text-muted-foreground">No order data yet</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={mealPop} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={3}>
                    {mealPop.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card className="rounded-2xl p-5 border-border/60">
          <div className="font-semibold mb-1">Completed vs Total Orders</div>
          <div className="text-sm text-muted-foreground mb-4">Delivery completion rate this week</div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ordersPerDay}>
                <defs>
                  <linearGradient id="dg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="oklch(0.55 0.18 245)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="oklch(0.55 0.18 245)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.5 0.02 250 / 0.15)" />
                <XAxis dataKey="day" stroke="currentColor" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="currentColor" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12 }} />
                <Area type="monotone" dataKey="orders" stroke="oklch(0.55 0.18 245)" strokeWidth={2} fill="url(#dg)" />
                <Area type="monotone" dataKey="completed" stroke="oklch(0.7 0.15 165)" strokeWidth={2} fill="none" strokeDasharray="4 2" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
