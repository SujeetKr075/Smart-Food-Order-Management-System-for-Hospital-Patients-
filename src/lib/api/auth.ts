import { supabase } from "../supabase";
import type { Role } from "../database.types";

export async function signUp(email: string, password: string, name: string, role: Role, hospital: string) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { name, role, hospital } },
  });
  if (error) throw error;

  // Insert into profiles table
  if (data.user) {
    const { error: profileError } = await supabase.from("profiles").insert({
      id: data.user.id,
      name,
      email,
      role,
      hospital,
      avatar_url: null,
    });
    if (profileError) throw profileError;

    // If patient role, create patient record
    if (role === "patient") {
      await supabase.from("patients").insert({
        user_id: data.user.id,
        status: "stable",
        diet_adherence: 100,
      });
    }
  }

  return data;
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getProfile(userId: string) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();
  if (error) throw error;
  return data;
}

export async function updateProfile(userId: string, updates: { name?: string; hospital?: string; avatar_url?: string }) {
  const { data, error } = await supabase
    .from("profiles")
    .update(updates)
    .eq("id", userId)
    .select()
    .single();
  if (error) throw error;
  return data;
}
