import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Eye, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { getPatientsByDoctor, type PatientWithProfile } from "@/lib/api/patients";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/doctor/patients")({
  component: DoctorPatients,
});

function DoctorPatients() {
  const { user } = useAuth();
  const [patients, setPatients] = useState<PatientWithProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!user) return;
    getPatientsByDoctor(user.id)
      .then(setPatients)
      .catch(() => toast.error("Failed to load patients"))
      .finally(() => setLoading(false));
  }, [user]);

  const filtered = patients.filter((p) =>
    p.profiles.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.diagnosis ?? "").toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Patient Management</h1>
        <p className="text-sm text-muted-foreground">View and manage your assigned patients.</p>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input className="pl-9" placeholder="Search patients..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">No patients assigned yet.</div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((p) => (
            <Card key={p.id} className="rounded-2xl p-5 border-border/60">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="font-semibold">{p.profiles.name}</div>
                  <div className="text-xs text-muted-foreground font-mono">Room {p.ward ?? "—"} · Bed {p.bed ?? "—"}</div>
                </div>
                <Badge className={
                  p.status === "stable" ? "bg-green-500/15 text-green-600" :
                  p.status === "critical" ? "bg-red-500/15 text-red-600" :
                  "bg-yellow-500/15 text-yellow-600"
                }>{p.status}</Badge>
              </div>
              <div className="grid grid-cols-2 gap-2 mb-4">
                <div className="rounded-lg bg-muted/50 p-2">
                  <div className="text-xs text-muted-foreground">Diagnosis</div>
                  <div className="text-sm font-medium truncate">{p.diagnosis ?? "—"}</div>
                </div>
                <div className="rounded-lg bg-muted/50 p-2">
                  <div className="text-xs text-muted-foreground">Adherence</div>
                  <div className="text-sm font-medium">{p.diet_adherence}%</div>
                </div>
              </div>
              <Button variant="outline" size="sm" className="w-full gap-2" onClick={() => toast.info(`Viewing ${p.profiles.name}`)}>
                <Eye className="h-4 w-4" /> View Profile
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
