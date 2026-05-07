import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/permissions")({
  component: AdminPermissions,
});

const roles = [
  {
    role: "Patient",
    color: "bg-blue-500/15 text-blue-600",
    permissions: ["Browse meals", "Place orders", "View diet plan", "Track orders", "Submit feedback", "Edit profile"],
    restricted: ["Approve orders", "Manage users", "View analytics", "Kitchen board"],
  },
  {
    role: "Doctor",
    color: "bg-green-500/15 text-green-600",
    permissions: ["View patients", "Assign diet plans", "Approve/reject orders", "View health reports", "Send notifications"],
    restricted: ["Manage users", "Manage meals", "Financial reports", "Kitchen board"],
  },
  {
    role: "Kitchen Staff",
    color: "bg-orange-500/15 text-orange-600",
    permissions: ["View approved orders", "Update prep status", "Manage inventory", "Dispatch deliveries", "View kitchen analytics"],
    restricted: ["Patient data", "Doctor approvals", "User management", "Financial data"],
  },
  {
    role: "Admin",
    color: "bg-purple-500/15 text-purple-600",
    permissions: ["Full system access", "User management", "Meal management", "All analytics", "All reports", "RBAC control"],
    restricted: [],
  },
];

function AdminPermissions() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Permissions & Roles</h1>
        <p className="text-sm text-muted-foreground">Manage role-based access control across the platform.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {roles.map((r) => (
          <Card key={r.role} className="rounded-2xl p-5 border-border/60">
            <div className="flex items-center justify-between mb-4">
              <Badge className={r.color + " text-sm px-3 py-1"}>{r.role}</Badge>
              <Button variant="outline" size="sm" onClick={() => toast.info(`Editing ${r.role} permissions`)}>Edit</Button>
            </div>
            <div className="space-y-3">
              <div>
                <div className="text-xs font-medium text-green-600 mb-1.5">✓ Allowed</div>
                <div className="flex flex-wrap gap-1.5">
                  {r.permissions.map((p) => (
                    <span key={p} className="text-xs rounded-lg bg-green-500/10 text-green-700 dark:text-green-400 px-2 py-0.5">{p}</span>
                  ))}
                </div>
              </div>
              {r.restricted.length > 0 && (
                <div>
                  <div className="text-xs font-medium text-red-500 mb-1.5">✗ Restricted</div>
                  <div className="flex flex-wrap gap-1.5">
                    {r.restricted.map((p) => (
                      <span key={p} className="text-xs rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 px-2 py-0.5">{p}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
