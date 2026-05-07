import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Users, ClipboardCheck, AlertTriangle, HeartPulse, Loader2 } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAuth } from "@/lib/auth-context";
import { getPatientsByDoctor, type PatientWithProfile } from "@/lib/api/patients";
import { getPendingOrders, type OrderWithItems } from "@/lib/api/orders";
import { approveOrder, rejectOrder } from "@/lib/api/approvals";
import { toast } from "sonner";

export const Route = createFileRoute("/doctor/")({
  component: DoctorOverview,
});

function DoctorOverview() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [patients, setPatients] = useState<PatientWithProfile[]>([]);
  const [pendingOrders, setPendingOrders] = useState<OrderWithItems[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      getPatientsByDoctor(user.id).then(setPatients),
      getPendingOrders().then(setPendingOrders),
    ]).catch(() => toast.error("Failed to load data"))
      .finally(() => setLoading(false));
  }, [user]);

  async function handleApproval(orderId: string, action: "approved" | "rejected") {
    if (!user) return;
    try {
      if (action === "approved") await approveOrder(orderId, user.id);
      else await rejectOrder(orderId, user.id);
      setPendingOrders((prev) => prev.filter((o) => o.id !== orderId));
      toast.success(`Order ${action}`);
    } catch { toast.error("Action failed"); }
  }

  const critical = patients.filter((p) => p.status === "critical").length;
  const avgAdherence = patients.length > 0
    ? Math.round(patients.reduce((s, p) => s + p.diet_adherence, 0) / patients.length)
    : 0;

  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-semibold tracking-tight">Good {new Date().getHours() < 12 ? "morning" : "afternoon"}, Dr. {user?.name?.split(" ")[0]}</h1>
        <p className="text-sm text-muted-foreground">Monitor your patients and pending approvals.</p>
      </motion.div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Active Patients" value={String(patients.length)} delta="Assigned to you" />
        <StatCard icon={ClipboardCheck} label="Pending Approvals" value={String(pendingOrders.length)} delta="Needs attention" accent />
        <StatCard icon={AlertTriangle} label="High-Risk Patients" value={String(critical)} delta="Monitor closely" />
        <StatCard icon={HeartPulse} label="Diet Compliance" value={`${avgAdherence}%`} delta="Average across patients" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="rounded-2xl border-border/60 overflow-hidden">
          <div className="p-5 border-b border-border/60 flex items-center justify-between">
            <span className="font-semibold">Patient Overview</span>
            <Button variant="ghost" size="sm" onClick={() => navigate({ to: "/doctor/patients" })}>View all</Button>
          </div>
          {patients.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">No patients assigned yet.</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient</TableHead>
                  <TableHead>Ward</TableHead>
                  <TableHead>Diagnosis</TableHead>
                  <TableHead>Adherence</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {patients.slice(0, 5).map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.profiles.name}</TableCell>
                    <TableCell>{p.ward ?? "—"}</TableCell>
                    <TableCell><Badge variant="secondary">{p.diagnosis ?? "—"}</Badge></TableCell>
                    <TableCell>{p.diet_adherence}%</TableCell>
                    <TableCell>
                      <Badge className={
                        p.status === "stable" ? "bg-green-500/15 text-green-600" :
                        p.status === "critical" ? "bg-red-500/15 text-red-600" :
                        "bg-yellow-500/15 text-yellow-600"
                      }>{p.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>

        <Card className="rounded-2xl border-border/60 overflow-hidden">
          <div className="p-5 border-b border-border/60 flex items-center justify-between">
            <span className="font-semibold">Pending Meal Approvals</span>
            <Button variant="ghost" size="sm" onClick={() => navigate({ to: "/doctor/approvals" })}>View all</Button>
          </div>
          {pendingOrders.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">All caught up! No pending approvals.</div>
          ) : (
            <div className="divide-y divide-border/60">
              {pendingOrders.slice(0, 4).map((o) => {
                const patientName = (o.patients as any)?.profiles?.name ?? "Unknown";
                const mealName = o.order_items?.[0] && (o.order_items[0] as any).meals?.name || "—";
                return (
                  <div key={o.id} className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <div className="font-medium text-sm">{patientName}</div>
                      <div className="text-xs text-muted-foreground">{mealName} · {o.total_calories} kcal</div>
                    </div>
                    <div className="flex gap-2">
                      <Badge className="bg-green-500/15 text-green-600 cursor-pointer hover:bg-green-500/25" onClick={() => handleApproval(o.id, "approved")}>Approve</Badge>
                      <Badge className="bg-red-500/15 text-red-600 cursor-pointer hover:bg-red-500/25" onClick={() => handleApproval(o.id, "rejected")}>Reject</Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
