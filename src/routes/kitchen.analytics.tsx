import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { useEffect, useState } from "react";
import { StatCard } from "@/components/stat-card";
import { Clock, ChefHat, Star, TrendingUp } from "lucide-react";
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { getMealPopularity } from "@/lib/api/analytics";

export const Route = createFileRoute("/kitchen/analytics")({
  component: KitchenAnalytics,
});

const prepTimes = [
  { meal: "Salmon Bowl", avg: 14 }, { meal: "Veggie Plate", avg: 9 },
  { meal: "Renal Chicken", avg: 18 }, { meal: "Pasta", avg: 11 },
  { meal: "Fruit Bowl", avg: 6 }, { meal: "Soft Meal", avg: 13 },
];

function KitchenAnalytics() {
  const [mealPop, setMealPop] = useState<{ name: string; value: number }[]>([]);

  useEffect(() => {
    getMealPopularity().then(setMealPop).catch(() => {});
  }, []);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Kitchen Analytics</h1>
        <p className="text-sm text-muted-foreground">Preparation times, efficiency and meal popularity.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Clock} label="Avg Prep Time" value="11 min" delta="-2 min vs last week" accent />
        <StatCard icon={ChefHat} label="Meals Today" value="284" delta="+12.4%" />
        <StatCard icon={Star} label="Efficiency Score" value="94%" delta="+3% this week" />
        <StatCard icon={TrendingUp} label="On-Time Rate" value="96%" delta="Target: 95%" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="rounded-2xl p-5 border-border/60">
          <div className="font-semibold mb-1">Avg Preparation Time by Meal</div>
          <div className="text-sm text-muted-foreground mb-4">In minutes</div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={prepTimes} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.5 0.02 250 / 0.15)" />
                <XAxis type="number" stroke="currentColor" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="meal" stroke="currentColor" fontSize={11} tickLine={false} axisLine={false} width={80} />
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12 }} />
                <Bar dataKey="avg" fill="oklch(0.65 0.18 45)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="rounded-2xl p-5 border-border/60">
          <div className="font-semibold mb-1">Most Prepared Meals</div>
          <div className="text-sm text-muted-foreground mb-4">By diet category this week</div>
          <div className="space-y-3">
            {mealPop.map((m, i) => (
              <div key={m.name} className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground w-4">{i + 1}</span>
                <div className="flex-1">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium">{m.name}</span>
                    <span className="text-muted-foreground">{m.value}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${(m.value / (mealPop[0]?.value || 1)) * 100}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
