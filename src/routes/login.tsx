import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AuthLayout } from "@/components/auth-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, User, Stethoscope, ChefHat, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useAuth, type Role } from "@/lib/auth-context";

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

const roles: { value: Role; label: string; icon: React.ElementType; color: string }[] = [
  { value: "patient", label: "Patient", icon: User, color: "bg-blue-500/10 text-blue-600 border-blue-200" },
  { value: "doctor", label: "Doctor", icon: Stethoscope, color: "bg-green-500/10 text-green-600 border-green-200" },
  { value: "kitchen", label: "Kitchen Staff", icon: ChefHat, color: "bg-orange-500/10 text-orange-600 border-orange-200" },
  { value: "admin", label: "Admin", icon: ShieldCheck, color: "bg-purple-500/10 text-purple-600 border-purple-200" },
];

const roleDestination: Record<Role, string> = {
  patient: "/patient",
  doctor: "/doctor",
  kitchen: "/kitchen",
  admin: "/admin",
};

function LoginPage() {
  const [show, setShow] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { login, user } = useAuth();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setSubmitting(true);
    try {
      await login(fd.get("email") as string, fd.get("password") as string);
      toast.success("Signed in successfully");
      // user role is loaded from DB — redirect after auth state updates
    } catch (err: any) {
      toast.error(err.message ?? "Sign in failed");
    } finally {
      setSubmitting(false);
    }
  }

  // Redirect once user is loaded
  if (user) {
    navigate({ to: roleDestination[user.role] });
    return null;
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to continue to your dashboard."
      footer={<>Don't have an account? <Link to="/register" className="text-primary hover:underline">Create one</Link></>}
    >
      <form className="space-y-5" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <Label>Role</Label>
          <div className="grid grid-cols-2 gap-2">
            {roles.map((r) => (
              <div key={r.value} className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium ${r.color}`}>
                <r.icon className="h-4 w-4" />{r.label}
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">Your role is determined by your registered account.</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input name="email" id="email" type="email" placeholder="you@hospital.org" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input id="password" name="password" type={show ? "text" : "password"} placeholder="••••••••" required />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-label="Toggle password">
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <div className="text-right text-xs">
            <Link to="/forgot-password" className="text-primary hover:underline">Forgot password?</Link>
          </div>
        </div>

        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? "Signing in..." : "Sign in"}
        </Button>
      </form>
    </AuthLayout>
  );
}
