import { supabase } from "../supabase";
import type { DietPlan, DietPlanMeal } from "../database.types";

export interface DietPlanWithMeals extends DietPlan {
  diet_plan_meals: (DietPlanMeal & { meals: { id: string; name: string; calories: number; category: string } })[];
}

export async function getDietPlanByPatient(patientId: string) {
  const { data, error } = await supabase
    .from("diet_plans")
    .select(`*, diet_plan_meals(*, meals(id, name, calories, category))`)
    .eq("patient_id", patientId)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();
  if (error && error.code !== "PGRST116") throw error; // PGRST116 = no rows
  return data as DietPlanWithMeals | null;
}

export async function createDietPlan(
  plan: Omit<DietPlan, "id" | "created_at">,
  mealSelections: { meal_id: string; allowed: boolean }[]
) {
  const { data: dietPlan, error: planError } = await supabase
    .from("diet_plans")
    .insert(plan)
    .select()
    .single();
  if (planError) throw planError;

  if (mealSelections.length > 0) {
    const { error: mealsError } = await supabase.from("diet_plan_meals").insert(
      mealSelections.map((m) => ({ ...m, diet_plan_id: dietPlan.id }))
    );
    if (mealsError) throw mealsError;
  }

  return dietPlan as DietPlan;
}

export async function updateDietPlan(id: string, updates: Partial<Omit<DietPlan, "id" | "created_at">>) {
  const { data, error } = await supabase
    .from("diet_plans")
    .update(updates)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as DietPlan;
}
