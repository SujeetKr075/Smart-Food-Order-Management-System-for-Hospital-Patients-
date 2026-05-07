import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/patient/settings")({
  component: PatientSettings,
});

function PatientSettings() {
  const { user } = useAuth();
  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Profile Settings</h1>
        <p className="text-sm text-muted-foreground">Manage your personal and medical details.</p>
      </div>

      <Card className="rounded-2xl p-5 border-border/60">
        <div className="font-semibold mb-4">Personal Details</div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2"><Label>Full Name</Label><Input defaultValue={user?.name} /></div>
          <div className="space-y-2"><Label>Email</Label><Input defaultValue={user?.email} /></div>
          <div className="space-y-2"><Label>Phone</Label><Input placeholder="+91 98765 43210" /></div>
          <div className="space-y-2"><Label>Date of Birth</Label><Input type="date" /></div>
        </div>
        <Button className="mt-4" onClick={() => toast.success("Personal details saved")}>Save Changes</Button>
      </Card>

      <Card className="rounded-2xl p-5 border-border/60">
        <div className="font-semibold mb-4">Ward & Bed Details</div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2"><Label>Ward</Label><Input placeholder="Ward 3B" /></div>
          <div className="space-y-2"><Label>Bed Number</Label><Input placeholder="Bed 12" /></div>
          <div className="space-y-2"><Label>Admission Date</Label><Input type="date" /></div>
          <div className="space-y-2"><Label>Attending Doctor</Label><Input placeholder="Dr. Sara Lin" /></div>
        </div>
        <Button className="mt-4" onClick={() => toast.success("Ward details saved")}>Save Changes</Button>
      </Card>

      <Card className="rounded-2xl p-5 border-border/60">
        <div className="font-semibold mb-4">Medical Information</div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2"><Label>Primary Diagnosis</Label><Input placeholder="Type 2 Diabetes" /></div>
          <div className="space-y-2"><Label>Allergies</Label><Input placeholder="Peanuts, Shellfish" /></div>
          <div className="space-y-2"><Label>Blood Group</Label><Input placeholder="O+" /></div>
          <div className="space-y-2"><Label>Weight (kg)</Label><Input type="number" placeholder="72" /></div>
        </div>
        <Button className="mt-4" onClick={() => toast.success("Medical info saved")}>Save Changes</Button>
      </Card>
    </div>
  );
}
