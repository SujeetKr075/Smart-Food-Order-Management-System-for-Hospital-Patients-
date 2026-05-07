import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AuthLayout } from "@/components/auth-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { User, Stethoscope, ChefHat, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { signUp } from "@/lib/api/auth";
import { useAuth, type Role } from "@/lib/auth-context";

export const Route = createFileRoute("/register")({
  component: RegisterPage,
});

const roles: { value: Role; label: string; icon: React.ElementType; color: string }[] = [
  { value: "patient", label: "Patient", icon: User, color: "bg-blue-500/10 text-blue-600 border-blue-200" },
  { value: "doctor", label: "Doctor", icon: Stethoscope, color: "bg-green-500/10 text-green-600 border-green-200" },
  { value: "kitchen", label: "Kitchen Staff", icon: ChefHat, color: "bg-orange-500/10 text-orange-600 border-orange-200" },
  { value: "admin", label: "Admin", icon: ShieldCheck, color: "bg-purple-500/10 text-purple-600 border-purple-200" },
];

function RegisterPage() {
  const [role, setRole] = useState<Role>("patient");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = `${fd.get("firstName")} ${fd.get("lastName")}`;
    setSubmitting(true);
    try {
      await signUp(
        fd.get("email") as string,
        fd.get("password") as string,
        name,
        role,
        fd.get("hospital") as string
      );
      // Auto login after signup (works when email confirmation is disabled)
      await login(fd.get("email") as string, fd.get("password") as string);
      toast.success("Account created successfully!");
      const dest: Record<string, string> = { patient: "/patient", doctor: "/doctor", kitchen: "/kitchen", admin: "/admin" };
      navigate({ to: dest[role] });
    } catch (err: any) {
      toast.error(err.message ?? "Registration failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Choose your role to get started."
      footer={<>Already have an account? <Link to="/login" className="text-primary hover:underline">Sign in</Link></>}
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <Label>I am a</Label>
          <div className="grid grid-cols-2 gap-2">
            {roles.map((r) => (
              <button
                key={r.value}
                type="button"
                onClick={() => setRole(r.value)}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition-all ${
                  role === r.value
                    ? r.color + " border-current ring-2 ring-current/20"
                    : "border-border bg-muted/40 text-muted-foreground hover:bg-muted"
                }`}
              >
                <r.icon className="h-4 w-4" />{r.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2"><Label>First name</Label><Input name="firstName" required placeholder="Sara" /></div>
          <div className="space-y-2"><Label>Last name</Label><Input name="lastName" required placeholder="Lin" /></div>
        </div>
        <div className="space-y-2"><Label>Hospital</Label><Input name="hospital" required placeholder="Apollo Health" /></div>
        <div className="space-y-2"><Label>Email</Label><Input name="email" type="email" required placeholder="you@hospital.org" /></div>
        <div className="space-y-2"><Label>Password</Label><Input name="password" type="password" required placeholder="At least 8 characters" minLength={8} /></div>

        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? "Creating account..." : "Create account"}
        </Button>
      </form>
    </AuthLayout>
  );
}
