import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AuthLayout } from "@/components/auth-layout";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { toast } from "sonner";
import { useState } from "react";
import { useAuth, type Role } from "@/lib/auth-context";

export const Route = createFileRoute("/otp")({
  component: OtpPage,
});

const roleDestination: Record<Role, string> = {
  patient: "/patient",
  doctor: "/doctor",
  kitchen: "/kitchen",
  admin: "/admin",
};

function OtpPage() {
  const [code, setCode] = useState("");
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <AuthLayout
      title="Verify your email"
      subtitle="Enter the 6-digit code we sent to your inbox."
      footer={<><Link to="/login" className="text-primary hover:underline">Back to sign in</Link></>}
    >
      <form className="space-y-6" onSubmit={(e) => {
        e.preventDefault();
        if (code.length < 6) return toast.error("Enter the full 6-digit code");
        toast.success("Verified successfully");
        const dest = user ? roleDestination[user.role] : "/login";
        navigate({ to: dest });
      }}>
        <div className="flex justify-center">
          <InputOTP maxLength={6} value={code} onChange={setCode}>
            <InputOTPGroup>
              {Array.from({ length: 6 }).map((_, i) => <InputOTPSlot key={i} index={i} />)}
            </InputOTPGroup>
          </InputOTP>
        </div>
        <Button className="w-full" type="submit">Verify</Button>
      </form>
    </AuthLayout>
  );
}
