import { Link } from "@tanstack/react-router";
import { Activity } from "lucide-react";
import type { ReactNode } from "react";

export function AuthLayout({ title, subtitle, children, footer }: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex relative items-center justify-center p-10 overflow-hidden bg-[image:var(--gradient-hero)] text-primary-foreground">
        <div className="absolute inset-0 opacity-30" style={{ background: "radial-gradient(60% 60% at 30% 30%, white, transparent 60%)" }} />
        <div className="relative max-w-md">
          <Link to="/" className="flex items-center gap-2 font-semibold mb-10">
            <span className="grid place-items-center h-9 w-9 rounded-xl bg-white/15 backdrop-blur"><Activity className="h-4 w-4" /></span>
            MediMeal
          </Link>
          <h2 className="text-4xl font-semibold tracking-tight leading-tight">
            Smarter nutrition. Safer patients. Happier teams.
          </h2>
          <p className="mt-4 opacity-90">
            One platform for ordering, validating, preparing and delivering hospital meals — backed by AI.
          </p>
          <div className="mt-10 grid grid-cols-3 gap-4 text-sm">
            {[
              { v: "10k+", l: "Orders" },
              { v: "98%", l: "Accuracy" },
              { v: "120+", l: "Hospitals" },
            ].map((s) => (
              <div key={s.l} className="rounded-2xl bg-white/10 backdrop-blur p-3">
                <div className="text-xl font-semibold">{s.v}</div>
                <div className="opacity-80 text-xs">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center p-6 sm:p-10 bg-background">
        <div className="w-full max-w-md">
          <Link to="/" className="lg:hidden flex items-center gap-2 font-semibold mb-6">
            <span className="grid place-items-center h-8 w-8 rounded-xl bg-[image:var(--gradient-hero)] text-primary-foreground">
              <Activity className="h-4 w-4" />
            </span>
            MediMeal
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-6 text-sm text-muted-foreground text-center">{footer}</div>}
        </div>
      </div>
    </div>
  );
}