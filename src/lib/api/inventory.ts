import { supabase } from "../supabase";
import type { InventoryItem } from "../database.types";

export async function getInventory() {
  const { data, error } = await supabase
    .from("inventory")
    .select("*")
    .order("name");
  if (error) throw error;
  return data as InventoryItem[];
}

export async function updateStock(id: string, stock: number) {
  const { data, error } = await supabase
    .from("inventory")
    .update({ stock })
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as InventoryItem;
}

export async function getLowStockItems() {
  const { data, error } = await supabase
    .from("inventory")
    .select("*")
    .order("name");
  if (error) throw error;
  return (data as InventoryItem[]).filter((item) => item.stock <= item.min_stock);
}

export function isLowStock(item: InventoryItem) {
  return item.stock <= item.min_stock;
}

export function isCriticalStock(item: InventoryItem) {
  return item.stock <= item.min_stock * 0.5;
}
