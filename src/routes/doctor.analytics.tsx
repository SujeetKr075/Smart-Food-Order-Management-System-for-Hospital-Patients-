import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar } from "recharts";
import { useAuth } from "@/lib/auth-context";
import { getPatientsByDoctor, type PatientWithProfile } from "@/lib/api/patients";
import { getOrdersPerDay } from "@/lib/api/analytics";
import { toast } from "sonner";

export const Route = createFileRoute("/doctor/analytics")({
  component: DoctorAnalytics,
});

function DoctorAnalytics() {
  const { user } = useAuth();
  const [patients, setPatients] = useState<PatientWithProfile[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      getPatientsByDoctor(user.id).then(setPatients),
      getOrdersPerDay().then(setChartData),
    ]).catch(() => toast.error("Failed to load analytics"))
      .finally(() => setLoading(false));
  }, [user]);

  // Build adherence trend from real patient data grouped by status
  const adherenceTrend = patients.length > 0
    ? [{ week: "Now", score: Math.round(patients.reduce((s, p) => s + p.diet_adherence, 0) / patients.length) }]
    : [];

  // Missed meals = orders that were rejected per day
  const missedMeals = chartData.map((d) => ({ day: d.day, missed: Math.max(0, d.orders - d.completed) }));

  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Health Reports & Analytics</h1>
        <p className="text-sm text-muted-foreground">Diet adherence, calorie trends and nutrition analysis.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="rounded-2xl p-5 border-border/60">
          <div className="font-semibold mb-1">Orders Per Day</div>
          <div className="text-sm text-muted-foreground mb-4">This week across your patients</div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="oklch(0.7 0.15 165)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="oklch(0.7 0.15 165)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.5 0.02 250 / 0.15)" />
                <XAxis dataKey="day" stroke="currentColor" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="currentColor" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12 }} />
                <Area type="monotone" dataKey="orders" stroke="oklch(0.7 0.15 165)" strokeWidth={2} fill="url(#ag)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="rounded-2xl p-5 border-border/60">
          <div className="font-semibold mb-1">Incomplete Orders This Week</div>
          <div className="text-sm text-muted-foreground mb-4">Orders not yet delivered per day</div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={missedMeals}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.5 0.02 250 / 0.15)" />
                <XAxis dataKey="day" stroke="currentColor" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="currentColor" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12 }} />
                <Bar dataKey="missed" fill="oklch(0.65 0.2 25)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card className="rounded-2xl p-5 border-border/60">
        <div className="font-semibold mb-4">Patient Nutrition Summary</div>
        {patients.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">No patients assigned yet.</p>
        ) : (
          <div className="space-y-3">
            {patients.map((p) => (
              <div key={p.id} className="flex items-center gap-4">
                <div className="w-32 text-sm font-medium truncate">{p.profiles.name}</div>
                <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${p.diet_adherence}%` }} />
                </div>
                <div className="text-sm font-semibold w-12 text-right">{p.diet_adherence}%</div>
                <Badge className={
                  p.status === "stable" ? "bg-green-500/15 text-green-600" :
                  p.status === "critical" ? "bg-red-500/15 text-red-600" :
                  "bg-yellow-500/15 text-yellow-600"
                }>{p.status}</Badge>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
