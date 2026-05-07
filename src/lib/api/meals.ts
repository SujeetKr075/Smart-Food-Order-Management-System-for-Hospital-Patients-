import { supabase } from "../supabase";
import type { Meal } from "../database.types";

export async function getMeals(filters?: { category?: string; available?: boolean }) {
  let query = supabase.from("meals").select("*").order("name");

  if (filters?.category) query = query.eq("category", filters.category);
  if (filters?.available !== undefined) query = query.eq("available", filters.available);

  const { data, error } = await query;
  if (error) throw error;
  return data as Meal[];
}

export async function getMealById(id: string) {
  const { data, error } = await supabase.from("meals").select("*").eq("id", id).single();
  if (error) throw error;
  return data as Meal;
}

export async function createMeal(meal: Omit<Meal, "id" | "created_at">) {
  const { data, error } = await supabase.from("meals").insert(meal).select().single();
  if (error) throw error;
  return data as Meal;
}

export async function updateMeal(id: string, updates: Partial<Omit<Meal, "id" | "created_at">>) {
  const { data, error } = await supabase.from("meals").update(updates).eq("id", id).select().single();
  if (error) throw error;
  return data as Meal;
}

export async function deleteMeal(id: string) {
  const { error } = await supabase.from("meals").delete().eq("id", id);
  if (error) throw error;
}

export async function toggleMealAvailability(id: string, available: boolean) {
  return updateMeal(id, { available });
}
