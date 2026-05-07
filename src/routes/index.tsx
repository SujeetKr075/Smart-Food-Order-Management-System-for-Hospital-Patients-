import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Brain, Activity, ShieldCheck, ChefHat, Truck, BarChart3,
  QrCode, Users, ArrowRight, CheckCircle2, Stethoscope, UtensilsCrossed,
  ClipboardCheck, MessageSquareHeart, Sparkles, Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion";
import {
  AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid,
} from "recharts";
import { SiteNavbar } from "@/components/site-navbar";
import { SiteFooter } from "@/components/site-footer";
import { ordersChart, stats, testimonials, pricing, faqs } from "@/lib/mock-data";

export const Route = createFileRoute("/")({
  component: LandingPage,
});

const features = [
  { icon: Brain, title: "AI Meal Recommendation", desc: "Personalized diets generated from patient profile and clinical history." },
  { icon: Activity, title: "Real-Time Order Tracking", desc: "From kitchen to bedside with live status and ETA." },
  { icon: ShieldCheck, title: "Diet Validation Engine", desc: "Block unsafe meals automatically based on allergies & conditions." },
  { icon: Stethoscope, title: "Doctor Approval Workflow", desc: "One-tap approval queue with full audit trail." },
  { icon: ChefHat, title: "Kitchen Dashboard", desc: "Kanban-style preparation queue with capacity planning." },
  { icon: BarChart3, title: "Analytics & Reports", desc: "Adherence, popularity, costs and clinical outcomes." },
  { icon: QrCode, title: "QR-Based Delivery", desc: "Verified bedside delivery with traceable handoffs." },
  { icon: Users, title: "Role-Based Access", desc: "Granular roles for doctors, nurses, kitchen and admin." },
];

const flow = [
  { icon: Users, title: "Patient", desc: "Order or auto-prescribed meal" },
  { icon: Stethoscope, title: "Doctor", desc: "Validate & approve" },
  { icon: ChefHat, title: "Kitchen", desc: "Prepare & pack" },
  { icon: Truck, title: "Delivery", desc: "Bedside QR handoff" },
  { icon: MessageSquareHeart, title: "Feedback", desc: "Rate and improve" },
];

function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <SiteNavbar />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 opacity-40"
          style={{
            background:
              "radial-gradient(60% 50% at 50% 0%, color-mix(in oklab, var(--primary) 30%, transparent), transparent 60%)",
          }}
        />
        <div className="container mx-auto px-4 pt-20 pb-16 md:pt-28 md:pb-24 grid lg:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <Badge variant="secondary" className="rounded-full px-3 py-1 mb-5">
              <Sparkles className="h-3.5 w-3.5 mr-1.5" /> Now with AI Meal Co-Pilot
            </Badge>
            <h1 className="text-4xl md:text-6xl font-semibold tracking-tight leading-[1.05]">
              Smart Diet-Based Food Management for{" "}
              <span className="bg-[image:var(--gradient-hero)] bg-clip-text text-transparent">
                Hospitals
              </span>
            </h1>
            <p className="mt-5 text-lg text-muted-foreground max-w-xl">
              Automate patient meal ordering, doctor approvals, kitchen workflows and
              delivery tracking with AI-powered hospital food management.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="shadow-[var(--shadow-glow)]">
                <Link to="/register">Get Started <ArrowRight className="h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/login">Live Demo</Link>
              </Button>
            </div>
            <div className="mt-8 flex items-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[oklch(var(--accent))]" /> HIPAA-ready</div>
              <div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[oklch(var(--accent))]" /> HL7 / FHIR</div>
              <div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[oklch(var(--accent))]" /> SOC 2</div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="relative"
          >
            <div className="absolute -inset-4 bg-[image:var(--gradient-hero)] opacity-20 blur-3xl rounded-[2rem]" />
            <Card className="relative rounded-3xl p-5 backdrop-blur-xl bg-card/80 border-border/60 shadow-[var(--shadow-soft)]">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="text-sm text-muted-foreground">Today’s Orders</div>
                  <div className="text-2xl font-semibold">1,284</div>
                </div>
                <Badge className="bg-[oklch(var(--accent))]/15 text-[oklch(var(--accent))] hover:bg-[oklch(var(--accent))]/15">+12.4%</Badge>
              </div>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={ordersChart}>
                    <defs>
                      <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="oklch(0.55 0.18 245)" stopOpacity={0.5} />
                        <stop offset="100%" stopColor="oklch(0.55 0.18 245)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.5 0.02 250 / 0.15)" />
                    <XAxis dataKey="day" stroke="currentColor" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="currentColor" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12 }} />
                    <Area type="monotone" dataKey="orders" stroke="oklch(0.55 0.18 245)" strokeWidth={2} fill="url(#g)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-3 gap-3 mt-4">
                {[
                  { l: "Diet Accuracy", v: "98%" },
                  { l: "Avg Prep", v: "11m" },
                  { l: "On-Time", v: "96%" },
                ].map((s) => (
                  <div key={s.l} className="rounded-2xl bg-muted/50 p-3">
                    <div className="text-xs text-muted-foreground">{s.l}</div>
                    <div className="text-lg font-semibold">{s.v}</div>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Trusted */}
      <section className="border-y border-border/60 bg-muted/30">
        <div className="container mx-auto px-4 py-10 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <div className="text-xs uppercase tracking-widest text-muted-foreground mb-3">Trusted by leading hospitals</div>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-3 opacity-70">
              {["Apollo", "Cleveland", "Mayo", "BlueCross", "CareWell", "St. Luke's"].map((n) => (
                <span key={n} className="text-lg font-semibold tracking-tight">{n}</span>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((s) => (
              <div key={s.label} className="rounded-2xl bg-card border border-border/60 p-4 text-center shadow-[var(--shadow-soft)]">
                <div className="text-2xl font-semibold">{s.value}</div>
                <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="container mx-auto px-4 py-20">
        <div className="max-w-2xl mx-auto text-center mb-12">
          <Badge variant="secondary" className="rounded-full">Platform</Badge>
          <h2 className="mt-4 text-3xl md:text-4xl font-semibold tracking-tight">Everything your hospital kitchen needs</h2>
          <p className="mt-3 text-muted-foreground">From admission to discharge — one workflow for nutrition, safety, and operations.</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.04 }}
            >
              <Card className="h-full rounded-2xl p-5 border-border/60 hover:border-primary/40 hover:shadow-[var(--shadow-soft)] transition-all group">
                <div className="h-10 w-10 rounded-xl grid place-items-center bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <f.icon className="h-5 w-5" />
                </div>
                <div className="mt-4 font-semibold">{f.title}</div>
                <div className="text-sm text-muted-foreground mt-1">{f.desc}</div>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Workflow */}
      <section id="workflow" className="bg-muted/30 border-y border-border/60">
        <div className="container mx-auto px-4 py-20">
          <div className="max-w-2xl mx-auto text-center mb-12">
            <Badge variant="secondary" className="rounded-full">Workflow</Badge>
            <h2 className="mt-4 text-3xl md:text-4xl font-semibold tracking-tight">A bedside-to-kitchen flow that just works</h2>
          </div>
          <div className="grid md:grid-cols-5 gap-4">
            {flow.map((s, i) => (
              <div key={s.title} className="relative">
                <Card className="rounded-2xl p-5 text-center border-border/60">
                  <div className="mx-auto h-11 w-11 rounded-xl grid place-items-center bg-[image:var(--gradient-hero)] text-primary-foreground shadow-[var(--shadow-glow)]">
                    <s.icon className="h-5 w-5" />
                  </div>
                  <div className="mt-3 font-semibold">{s.title}</div>
                  <div className="text-xs text-muted-foreground mt-1">{s.desc}</div>
                </Card>
                {i < flow.length - 1 && (
                  <div className="hidden md:block absolute top-1/2 -right-2 text-muted-foreground"><ArrowRight className="h-4 w-4" /></div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="container mx-auto px-4 py-20">
        <div className="max-w-2xl mx-auto text-center mb-12">
          <Badge variant="secondary" className="rounded-full">Loved by clinicians</Badge>
          <h2 className="mt-4 text-3xl md:text-4xl font-semibold tracking-tight">Trusted across hospital systems</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {testimonials.map((t) => (
            <Card key={t.name} className="rounded-2xl p-6 border-border/60">
              <div className="flex gap-1 text-[oklch(0.8_0.18_85)]">
                {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
              </div>
              <p className="mt-4 text-sm leading-relaxed">“{t.quote}”</p>
              <div className="mt-5">
                <div className="font-semibold text-sm">{t.name}</div>
                <div className="text-xs text-muted-foreground">{t.role}</div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="bg-muted/30 border-y border-border/60">
        <div className="container mx-auto px-4 py-20">
          <div className="max-w-2xl mx-auto text-center mb-12">
            <Badge variant="secondary" className="rounded-full">Pricing</Badge>
            <h2 className="mt-4 text-3xl md:text-4xl font-semibold tracking-tight">Simple plans that scale with you</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-5 max-w-5xl mx-auto">
            {pricing.map((p) => (
              <Card key={p.tier} className={`rounded-2xl p-6 border-border/60 relative ${p.featured ? "border-primary shadow-[var(--shadow-glow)]" : ""}`}>
                {p.featured && <Badge className="absolute -top-3 left-6">Most popular</Badge>}
                <div className="text-sm text-muted-foreground">{p.tier}</div>
                <div className="mt-2 flex items-end gap-1">
                  <div className="text-3xl font-semibold">{p.price}</div>
                  <div className="text-muted-foreground text-sm pb-1">{p.period}</div>
                </div>
                <ul className="mt-5 space-y-2 text-sm">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[oklch(var(--accent))]" /> {f}
                    </li>
                  ))}
                </ul>
                <Button className="mt-6 w-full" variant={p.featured ? "default" : "outline"} asChild>
                  <Link to="/register">{p.cta}</Link>
                </Button>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="container mx-auto px-4 py-20 max-w-3xl">
        <div className="text-center mb-10">
          <Badge variant="secondary" className="rounded-full">FAQ</Badge>
          <h2 className="mt-4 text-3xl md:text-4xl font-semibold tracking-tight">Frequently asked questions</h2>
        </div>
        <Accordion type="single" collapsible className="w-full">
          {faqs.map((f, i) => (
            <AccordionItem key={i} value={`item-${i}`}>
              <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 pb-20">
        <Card className="rounded-3xl p-10 md:p-14 text-center border-border/60 bg-[image:var(--gradient-hero)] text-primary-foreground relative overflow-hidden">
          <div className="absolute inset-0 opacity-20" style={{ background: "radial-gradient(40% 60% at 50% 0%, white, transparent 60%)" }} />
          <h3 className="text-3xl md:text-4xl font-semibold tracking-tight relative">Ready to modernize hospital nutrition?</h3>
          <p className="mt-3 opacity-90 relative">Onboard your first ward in under a week. No credit card required.</p>
          <div className="mt-6 flex justify-center gap-3 relative">
            <Button size="lg" variant="secondary" asChild>
              <Link to="/register">Start free trial</Link>
            </Button>
            <Button size="lg" variant="outline" className="bg-transparent border-white/30 text-primary-foreground hover:bg-white/10 hover:text-primary-foreground" asChild>
              <Link to="/login">View live demo</Link>
            </Button>
          </div>
        </Card>
      </section>

      <SiteFooter />
    </div>
  );
}
