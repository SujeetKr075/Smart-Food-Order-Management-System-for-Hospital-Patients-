// Landing page static data — not connected to database
// Dashboard pages use real Supabase data via src/lib/api/

export const stats = [
  { label: "Orders Managed", value: "10k+" },
  { label: "Diet Accuracy", value: "98%" },
  { label: "Hospitals", value: "120+" },
  { label: "Workflow Automation", value: "24/7" },
];

export const ordersChart = [
  { day: "Mon", orders: 240, completed: 220 },
  { day: "Tue", orders: 300, completed: 280 },
  { day: "Wed", orders: 280, completed: 260 },
  { day: "Thu", orders: 360, completed: 340 },
  { day: "Fri", orders: 410, completed: 390 },
  { day: "Sat", orders: 320, completed: 310 },
  { day: "Sun", orders: 270, completed: 260 },
];

export const testimonials = [
  { name: "Dr. Sara Lin", role: "Chief Dietitian, Apollo Health", quote: "MediMeal cut our diet errors by 80% and saved hours of nurse time every shift." },
  { name: "Rajiv Menon", role: "Hospital Admin, CareWell", quote: "The kitchen workflow alone is worth it. Beautiful, fast, and reliable." },
  { name: "Anna Park", role: "Head Nurse, BlueCross", quote: "Patients love the meal tracking. We finally have one source of truth." },
];

export const pricing = [
  { tier: "Starter", price: "$199", period: "/mo", features: ["Up to 50 beds", "Patient & Kitchen apps", "Email support"], cta: "Start free trial" },
  { tier: "Professional", price: "$599", period: "/mo", features: ["Up to 300 beds", "Doctor approvals", "AI meal recommendations", "Priority support"], cta: "Get started", featured: true },
  { tier: "Enterprise", price: "Custom", period: "", features: ["Unlimited beds", "SSO & RBAC", "Dedicated CSM", "On-prem option"], cta: "Contact sales" },
];

export const faqs = [
  { q: "Is MediMeal HIPAA compliant?", a: "Yes. All data is encrypted in transit and at rest, with audit logging and granular RBAC." },
  { q: "Can it integrate with our HIS/EMR?", a: "We support HL7 FHIR and provide REST APIs. Most integrations take less than two weeks." },
  { q: "Do you support custom diet rules?", a: "Absolutely. The diet validation engine is fully configurable per hospital." },
  { q: "What devices do kitchen and delivery staff use?", a: "Any modern browser on tablets or phones — no installation required." },
];
