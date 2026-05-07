import { supabase } from "../supabase";
import type { OrderApproval } from "../database.types";
import { updateOrderStatus } from "./orders";

export async function approveOrder(orderId: string, doctorId: string, remarks?: string) {
  const { data, error } = await supabase
    .from("order_approvals")
    .insert({ order_id: orderId, doctor_id: doctorId, action: "approved", remarks: remarks ?? null })
    .select()
    .single();
  if (error) throw error;

  await updateOrderStatus(orderId, "approved");
  return data as OrderApproval;
}

export async function rejectOrder(orderId: string, doctorId: string, remarks?: string) {
  const { data, error } = await supabase
    .from("order_approvals")
    .insert({ order_id: orderId, doctor_id: doctorId, action: "rejected", remarks: remarks ?? null })
    .select()
    .single();
  if (error) throw error;

  await updateOrderStatus(orderId, "rejected");
  return data as OrderApproval;
}

export async function getApprovalsByDoctor(doctorId: string) {
  const { data, error } = await supabase
    .from("order_approvals")
    .select(`*, orders(*, patients(profiles(name)))`)
    .eq("doctor_id", doctorId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}
