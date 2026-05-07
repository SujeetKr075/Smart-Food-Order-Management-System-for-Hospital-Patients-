import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, Target, Clock } from "lucide-react";

export const Route = createFileRoute("/patient/diet-plan")({
  component: PatientDietPlan,
});

const allowed = ["Grilled Salmon", "Brown Rice", "Steamed Vegetables", "Low-fat Yogurt", "Whole Wheat Bread", "Lentil Soup"];
const restricted = ["Fried Foods", "High-Sodium Snacks", "Sugary Drinks", "Red Meat", "Processed Foods"];
const timings = [
  { meal: "Breakfast", time: "7:00 – 8:00 AM", cal: 400 },
  { meal: "Lunch", time: "12:00 – 1:00 PM", cal: 600 },
  { meal: "Snack", time: "4:00 – 4:30 PM", cal: 150 },
  { meal: "Dinner", time: "7:00 – 8:00 PM", cal: 500 },
];

function PatientDietPlan() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">My Diet Plan</h1>
        <p className="text-sm text-muted-foreground">Assigned by Dr. Sara Lin · Updated 3 days ago</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card className="rounded-2xl p-5 border-border/60 text-center">
          <Target className="h-8 w-8 mx-auto text-primary mb-2" />
          <div className="text-2xl font-semibold">1,800</div>
          <div className="text-sm text-muted-foreground">Daily Calorie Target</div>
        </Card>
        <Card className="rounded-2xl p-5 border-border/60 text-center">
          <Badge className="mb-2">Diet Type</Badge>
          <div className="text-xl font-semibold">Diabetic</div>
          <div className="text-sm text-muted-foreground">Low-GI, Low-Sugar</div>
        </Card>
        <Card className="rounded-2xl p-5 border-border/60 text-center">
          <Clock className="h-8 w-8 mx-auto text-primary mb-2" />
          <div className="text-2xl font-semibold">4</div>
          <div className="text-sm text-muted-foreground">Meals Per Day</div>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Card className="rounded-2xl p-5 border-border/60">
          <div className="font-semibold mb-3 flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-green-600" /> Allowed Foods</div>
          <div className="space-y-2">
            {allowed.map((f) => (
              <div key={f} className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="h-3.5 w-3.5 text-green-500 shrink-0" />{f}
              </div>
            ))}
          </div>
        </Card>
        <Card className="rounded-2xl p-5 border-border/60">
          <div className="font-semibold mb-3 flex items-center gap-2"><XCircle className="h-4 w-4 text-red-500" /> Restricted Foods</div>
          <div className="space-y-2">
            {restricted.map((f) => (
              <div key={f} className="flex items-center gap-2 text-sm">
                <XCircle className="h-3.5 w-3.5 text-red-400 shrink-0" />{f}
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="rounded-2xl p-5 border-border/60">
        <div className="font-semibold mb-4">Meal Timings</div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {timings.map((t) => (
            <div key={t.meal} className="rounded-xl bg-muted/50 p-3">
              <div className="font-medium text-sm">{t.meal}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{t.time}</div>
              <div className="text-sm font-semibold mt-1">{t.cal} kcal</div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="rounded-2xl p-5 border-border/60">
        <div className="font-semibold mb-2">Doctor's Recommendations</div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Maintain consistent meal timings. Avoid skipping meals as it can cause blood sugar fluctuations.
          Increase water intake to at least 2.5L per day. Monitor post-meal glucose levels and report any
          readings above 180 mg/dL immediately.
        </p>
      </Card>
    </div>
  );
}
