import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Edit, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { getMeals, createMeal, deleteMeal, toggleMealAvailability } from "@/lib/api/meals";
import type { Meal } from "@/lib/database.types";

export const Route = createFileRoute("/admin/meals")({
  component: AdminMeals,
});

const emptyForm = { name: "", category: "High-Protein", calories: "", price: "", tag: "", available: true };

function AdminMeals() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getMeals()
      .then(setMeals)
      .catch(() => toast.error("Failed to load meals"))
      .finally(() => setLoading(false));
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const meal = await createMeal({
        name: form.name, category: form.category,
        calories: Number(form.calories), price: Number(form.price),
        tag: form.tag || null, available: true,
        protein_g: null, fat_g: null, carbs_g: null, image_url: null,
      });
      setMeals((prev) => [meal, ...prev]);
      setForm(emptyForm);
      setShowForm(false);
      toast.success("Meal added");
    } catch (err: any) {
      toast.error(err.message ?? "Failed to add meal");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string, name: string) {
    try {
      await deleteMeal(id);
      setMeals((prev) => prev.filter((m) => m.id !== id));
      toast.success(`${name} deleted`);
    } catch {
      toast.error("Failed to delete meal");
    }
  }

  async function handleToggle(meal: Meal) {
    try {
      const updated = await toggleMealAvailability(meal.id, !meal.available);
      setMeals((prev) => prev.map((m) => m.id === updated.id ? updated : m));
      toast.success(`${meal.name} marked as ${updated.available ? "available" : "unavailable"}`);
    } catch {
      toast.error("Failed to update availability");
    }
  }

  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Meal Management</h1>
          <p className="text-sm text-muted-foreground">Add, edit and manage all meals in the system.</p>
        </div>
        <Button className="gap-1" onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4" /> Add Meal
        </Button>
      </div>

      {showForm && (
        <Card className="rounded-2xl p-5 border-border/60">
          <div className="font-semibold mb-4">Add New Meal</div>
          <form onSubmit={handleCreate}>
            <div className="grid sm:grid-cols-2 gap-4 mb-4">
              <div className="space-y-2"><Label>Meal Name</Label><Input required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Grilled Salmon Bowl" /></div>
              <div className="space-y-2"><Label>Category</Label>
                <select className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
                  {["High-Protein", "Diabetic", "Renal", "Cardiac", "Pediatric", "Recovery"].map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="space-y-2"><Label>Calories</Label><Input required type="number" value={form.calories} onChange={(e) => setForm((f) => ({ ...f, calories: e.target.value }))} placeholder="540" /></div>
              <div className="space-y-2"><Label>Price ($)</Label><Input required type="number" step="0.01" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} placeholder="12.50" /></div>
              <div className="space-y-2"><Label>Tag</Label><Input value={form.tag} onChange={(e) => setForm((f) => ({ ...f, tag: e.target.value }))} placeholder="Heart-friendly" /></div>
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save Meal"}</Button>
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {meals.map((m) => (
          <Card key={m.id} className="rounded-2xl p-5 border-border/60">
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="font-semibold">{m.name}</div>
                <div className="text-xs text-muted-foreground">{m.category}</div>
              </div>
              {m.tag && <Badge variant="secondary">{m.tag}</Badge>}
            </div>
            <div className="grid grid-cols-3 gap-2 mb-4">
              <div className="rounded-lg bg-muted/50 p-2 text-center">
                <div className="text-xs text-muted-foreground">Calories</div>
                <div className="text-sm font-semibold">{m.calories}</div>
              </div>
              <div className="rounded-lg bg-muted/50 p-2 text-center">
                <div className="text-xs text-muted-foreground">Price</div>
                <div className="text-sm font-semibold">${m.price}</div>
              </div>
              <div className="rounded-lg bg-muted/50 p-2 text-center">
                <div className="text-xs text-muted-foreground">Status</div>
                <div className={`text-sm font-semibold ${m.available ? "text-green-600" : "text-red-500"}`}>{m.available ? "Active" : "Off"}</div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="flex-1 gap-1" onClick={() => handleToggle(m)}>
                <Edit className="h-3.5 w-3.5" /> {m.available ? "Disable" : "Enable"}
              </Button>
              <Button variant="destructive" size="sm" className="gap-1" onClick={() => handleDelete(m.id, m.name)}>
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
