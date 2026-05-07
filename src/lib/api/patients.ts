import { supabase } from "../supabase";
import type { Patient } from "../database.types";

export interface PatientWithProfile extends Patient {
  profiles: { name: string; email: string };
}

export async function getPatientByUserId(userId: string) {
  const { data, error } = await supabase
    .from("patients")
    .select("*, profiles!patients_user_id_fkey(name, email)")
    .eq("user_id", userId)
    .single();
  if (error) throw error;
  return data as PatientWithProfile;
}

export async function getPatientsByDoctor(doctorId: string) {
  const { data, error } = await supabase
    .from("patients")
    .select("*, profiles!patients_user_id_fkey(name, email)")
    .eq("attending_doctor_id", doctorId)
    .order("status");
  if (error) throw error;
  return data as PatientWithProfile[];
}

export async function getAllPatients() {
  const { data, error } = await supabase
    .from("patients")
    .select("*, profiles!patients_user_id_fkey(name, email)")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as PatientWithProfile[];
}

export async function updatePatient(id: string, updates: Partial<Omit<Patient, "id" | "created_at">>) {
  const { data, error } = await supabase
    .from("patients")
    .update(updates)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as Patient;
}
