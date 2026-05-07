import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { getMeals } from "@/lib/api/meals";
import { getPatientsByDoctor } from "@/lib/api/patients";
import { createDietPlan } from "@/lib/api/diet-plans";
import { useAuth } from "@/lib/auth-context";
import type { Meal } from "@/lib/database.types";
import type { PatientWithProfile } from "@/lib/api/patients";

export const Route = createFileRoute("/doctor/diet-plans")({
  component: DoctorDietPlans,
});

function DoctorDietPlans() {
  const { user } = useAuth();
  const [patientList, setPatientList] = useState<PatientWithProfile[]>([]);
  const [mealList, setMealList] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPatient, setSelectedPatient] = useState("");
  const [calLimit, setCalLimit] = useState("1800");
  const [dietType, setDietType] = useState("Diabetic");
  const [allowed, setAllowed] = useState<string[]>([]);
  const [restricted, setRestricted] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      getPatientsByDoctor(user.id).then((p) => {
        setPatientList(p);
        if (p.length > 0) setSelectedPatient(p[0].id);
      }),
      getMeals().then(setMealList),
    ]).catch(() => toast.error("Failed to load data"))
      .finally(() => setLoading(false));
  }, [user]);

  function toggleAllowed(id: string) {
    setAllowed((a) => a.includes(id) ? a.filter((x) => x !== id) : [...a, id]);
    setRestricted((r) => r.filter((x) => x !== id));
  }

  function toggleRestricted(id: string) {
    setRestricted((r) => r.includes(id) ? r.filter((x) => x !== id) : [...r, id]);
    setAllowed((a) => a.filter((x) => x !== id));
  }

  async function handleSave() {
    if (!user || !selectedPatient) return toast.error("Please select a patient");
    setSaving(true);
    try {
      await createDietPlan(
        {
          patient_id: selectedPatient,
          doctor_id: user.id,
          diet_type: dietType,
          calorie_limit: Number(calLimit),
          notes: null,
          breakfast_time: "07:30",
          lunch_time: "12:30",
          snack_time: "16:00",
          dinner_time: "19:30",
        },
        [
          ...allowed.map((id) => ({ meal_id: id, allowed: true })),
          ...restricted.map((id) => ({ meal_id: id, allowed: false })),
        ]
      );
      toast.success("Diet plan saved and assigned to patient");
      setAllowed([]);
      setRestricted([]);
    } catch (err: any) {
      toast.error(err.message ?? "Failed to save diet plan");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Diet Plan Assignment</h1>
        <p className="text-sm text-muted-foreground">Create and assign custom diet plans to patients.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="space-y-4">
          <Card className="rounded-2xl p-5 border-border/60">
            <div className="font-semibold mb-4">Plan Settings</div>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Patient</Label>
                <select
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                  value={selectedPatient}
                  onChange={(e) => setSelectedPatient(e.target.value)}
                >
                  {patientList.length === 0
                    ? <option>No patients assigned</option>
                    : patientList.map((p) => <option key={p.id} value={p.id}>{p.profiles.name}</option>)
                  }
                </select>
              </div>
              <div className="space-y-2">
                <Label>Diet Type</Label>
                <select
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                  value={dietType}
                  onChange={(e) => setDietType(e.target.value)}
                >
                  <option>Diabetic</option>
                  <option>Renal</option>
                  <option>Cardiac</option>
                  <option>High-Protein</option>
                  <option>Pediatric</option>
                  <option>Recovery</option>
                  <option>Celiac</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label>Daily Calorie Limit</Label>
                <Input type="number" value={calLimit} onChange={(e) => setCalLimit(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Meal Timings</Label>
                {["Breakfast", "Lunch", "Snack", "Dinner"].map((m) => (
                  <div key={m} className="flex items-center gap-2">
                    <span className="text-sm w-20">{m}</span>
                    <Input type="time" className="flex-1" defaultValue={m === "Breakfast" ? "07:30" : m === "Lunch" ? "12:30" : m === "Snack" ? "16:00" : "19:30"} />
                  </div>
                ))}
              </div>
              <Button className="w-full" onClick={handleSave} disabled={saving || patientList.length === 0}>
                {saving ? "Saving..." : "Save & Assign Plan"}
              </Button>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <Card className="rounded-2xl p-5 border-border/60">
            <div className="font-semibold mb-4">Meal Selection</div>
            {mealList.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No meals found.</p>
            ) : (
              <div className="space-y-2">
                {mealList.map((m) => (
                  <div key={m.id} className="flex items-center justify-between rounded-xl border border-border/60 px-4 py-3">
                    <div>
                      <div className="text-sm font-medium">{m.name}</div>
                      <div className="text-xs text-muted-foreground">{m.calories} kcal · {m.category}</div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => toggleAllowed(m.id)}
                        className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium border transition-colors ${allowed.includes(m.id) ? "bg-green-500/15 text-green-600 border-green-200" : "border-border text-muted-foreground hover:bg-muted"}`}
                      >
                        <CheckCircle2 className="h-3 w-3" /> Allow
                      </button>
                      <button
                        onClick={() => toggleRestricted(m.id)}
                        className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium border transition-colors ${restricted.includes(m.id) ? "bg-red-500/15 text-red-600 border-red-200" : "border-border text-muted-foreground hover:bg-muted"}`}
                      >
                        <XCircle className="h-3 w-3" /> Restrict
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
