import { supabase } from "../supabase";

export async function getOrderStats() {
  const { data, error } = await supabase
    .from("orders")
    .select("status, created_at, total_price");
  if (error) throw error;

  const total = data.length;
  const delivered = data.filter((o) => o.status === "delivered").length;
  const pending = data.filter((o) => o.status === "pending").length;
  const revenue = data.reduce((s, o) => s + (o.total_price ?? 0), 0);

  return { total, delivered, pending, revenue };
}

export async function getOrdersPerDay() {
  const { data, error } = await supabase
    .from("orders")
    .select("created_at, status")
    .gte("created_at", new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());
  if (error) throw error;

  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const grouped: Record<string, { orders: number; completed: number }> = {};

  data.forEach((o) => {
    const day = days[new Date(o.created_at).getDay()];
    if (!grouped[day]) grouped[day] = { orders: 0, completed: 0 };
    grouped[day].orders++;
    if (o.status === "delivered") grouped[day].completed++;
  });

  return Object.entries(grouped).map(([day, v]) => ({ day, ...v }));
}

export async function getMealPopularity() {
  const { data, error } = await supabase
    .from("order_items")
    .select("meal_id, meals(name, category), quantity");
  if (error) throw error;

  const grouped: Record<string, { name: string; value: number }> = {};
  (data as any[]).forEach((item) => {
    const cat = item.meals?.category ?? "Other";
    if (!grouped[cat]) grouped[cat] = { name: cat, value: 0 };
    grouped[cat].value += item.quantity;
  });

  return Object.values(grouped).sort((a, b) => b.value - a.value);
}

export async function getUserCounts() {
  const { data, error } = await supabase.from("profiles").select("role");
  if (error) throw error;

  return {
    total: data.length,
    patients: data.filter((u) => u.role === "patient").length,
    doctors: data.filter((u) => u.role === "doctor").length,
    kitchen: data.filter((u) => u.role === "kitchen").length,
    admins: data.filter((u) => u.role === "admin").length,
  };
}
