import { useNavigate } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { useAuth, type Role } from "@/lib/auth-context";
import { Activity } from "lucide-react";

interface GuardProps {
  role: Role;
  children: ReactNode;
}

export function RouteGuard({ role, children }: GuardProps) {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;
    if (!user) { navigate({ to: "/login" }); return; }
    if (user.role !== role) {
      const dest: Record<Role, string> = { patient: "/patient", doctor: "/doctor", kitchen: "/kitchen", admin: "/admin" };
      navigate({ to: dest[user.role] });
    }
  }, [user, loading, role]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <span className="grid place-items-center h-12 w-12 rounded-2xl bg-primary text-primary-foreground animate-pulse">
            <Activity className="h-6 w-6" />
          </span>
          <p className="text-sm text-muted-foreground">Loading MediMeal...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== role) return null;
  return <>{children}</>;
}
