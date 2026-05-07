import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Bell, UtensilsCrossed, HeartPulse } from "lucide-react";

export const Route = createFileRoute("/doctor/notifications")({
  component: DoctorNotifications,
});

const notifications = [
  { id: 1, type: "critical", icon: AlertTriangle, title: "Critical Patient Alert", desc: "Rohan Iyer (Room 112C) has not eaten in 6 hours.", time: "10 min ago", color: "text-red-600 bg-red-500/10" },
  { id: 2, type: "unsafe", icon: UtensilsCrossed, title: "Unsafe Food Order Blocked", desc: "Mira Patel attempted to order a high-potassium meal.", time: "32 min ago", color: "text-yellow-600 bg-yellow-500/10" },
  { id: 3, type: "missed", icon: Bell, title: "Missed Meal", desc: "Aarav Sharma missed breakfast today.", time: "2 hrs ago", color: "text-blue-600 bg-blue-500/10" },
  { id: 4, type: "adherence", icon: HeartPulse, title: "Low Diet Adherence", desc: "Rohan Iyer's adherence dropped to 76% this week.", time: "5 hrs ago", color: "text-orange-600 bg-orange-500/10" },
  { id: 5, type: "missed", icon: Bell, title: "Missed Meal", desc: "Lia Chen missed her afternoon snack.", time: "Yesterday", color: "text-blue-600 bg-blue-500/10" },
];

function DoctorNotifications() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Notifications</h1>
        <p className="text-sm text-muted-foreground">Alerts for unsafe orders, critical patients and missed meals.</p>
      </div>

      <div className="space-y-3">
        {notifications.map((n) => (
          <Card key={n.id} className="rounded-2xl p-4 border-border/60 flex items-start gap-4">
            <div className={`h-9 w-9 rounded-xl grid place-items-center shrink-0 ${n.color}`}>
              <n.icon className="h-4 w-4" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between gap-2">
                <div className="font-medium text-sm">{n.title}</div>
                <span className="text-xs text-muted-foreground shrink-0">{n.time}</span>
              </div>
              <div className="text-sm text-muted-foreground mt-0.5">{n.desc}</div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
