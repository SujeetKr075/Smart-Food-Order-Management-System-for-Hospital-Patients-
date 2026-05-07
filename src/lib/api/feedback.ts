import { supabase } from "../supabase";
import type { Feedback } from "../database.types";

export async function submitFeedback(feedback: Omit<Feedback, "id" | "created_at">) {
  const { data, error } = await supabase
    .from("feedback")
    .insert(feedback)
    .select()
    .single();
  if (error) throw error;
  return data as Feedback;
}

export async function getFeedbackByPatient(patientId: string) {
  const { data, error } = await supabase
    .from("feedback")
    .select(`*, orders(*, order_items(*, meals(name)))`)
    .eq("patient_id", patientId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function getAllFeedback() {
  const { data, error } = await supabase
    .from("feedback")
    .select(`*, patients(profiles(name)), orders(id)`)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function resolveFeedback(id: string) {
  const { data, error } = await supabase
    .from("feedback")
    .update({ status: "resolved" })
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as Feedback;
}
