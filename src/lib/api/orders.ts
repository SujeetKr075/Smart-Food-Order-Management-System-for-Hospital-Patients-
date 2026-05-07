import { supabase } from "../supabase";
import type { Order, OrderItem, OrderStatus } from "../database.types";

export interface OrderWithItems extends Order {
  order_items: (OrderItem & { meals: { name: string; calories: number } })[];
  patients: { user_id: string; ward: string | null; bed: string | null; profiles: { name: string } };
}

export async function createOrder(
  patientId: string,
  items: { meal_id: string; quantity: number; price_at_order: number }[],
  totalCalories: number,
  totalPrice: number,
  notes?: string
) {
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({ patient_id: patientId, status: "pending", total_calories: totalCalories, total_price: totalPrice, notes: notes ?? null })
    .select()
    .single();
  if (orderError) throw orderError;

  const { error: itemsError } = await supabase.from("order_items").insert(
    items.map((i) => ({ ...i, order_id: order.id }))
  );
  if (itemsError) throw itemsError;

  return order as Order;
}

export async function getOrdersByPatient(patientId: string) {
  const { data, error } = await supabase
    .from("orders")
    .select(`*, order_items(*, meals(name, calories))`)
    .eq("patient_id", patientId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as OrderWithItems[];
}

export async function getPendingOrders() {
  const { data, error } = await supabase
    .from("orders")
    .select(`*, order_items(*, meals(name, calories)), patients(ward, bed, profiles!patients_user_id_fkey(name))`)
    .in("status", ["pending", "approved"])
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data as OrderWithItems[];
}

export async function getAllOrders() {
  const { data, error } = await supabase
    .from("orders")
    .select(`*, order_items(*, meals(name, calories)), patients(ward, bed, profiles!patients_user_id_fkey(name))`)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as OrderWithItems[];
}

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  const { data, error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", orderId)
    .select()
    .single();
  if (error) throw error;
  return data as Order;
}

export function subscribeToOrders(patientId: string, callback: (order: Order) => void) {
  return supabase
    .channel(`orders:patient:${patientId}`)
    .on("postgres_changes", {
      event: "UPDATE",
      schema: "public",
      table: "orders",
      filter: `patient_id=eq.${patientId}`,
    }, (payload) => callback(payload.new as Order))
    .subscribe();
}

export function subscribeToNewOrders(callback: (order: Order) => void) {
  return supabase
    .channel("orders:kitchen")
    .on("postgres_changes", {
      event: "INSERT",
      schema: "public",
      table: "orders",
    }, (payload) => callback(payload.new as Order))
    .subscribe();
}
