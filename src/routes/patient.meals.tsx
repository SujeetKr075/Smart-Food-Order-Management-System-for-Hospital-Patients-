import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, ShoppingCart, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { getMeals } from "@/lib/api/meals";
import { useCart } from "@/lib/cart-context";
import type { Meal } from "@/lib/database.types";

export const Route = createFileRoute("/patient/meals")({
  component: PatientMeals,
});

const categories = ["All", "High-Protein", "Diabetic", "Renal", "Cardiac", "Pediatric", "Recovery"];

function PatientMeals() {
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("All");
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const { add } = useCart();

  useEffect(() => {
    getMeals({ available: true })
      .then(setMeals)
      .catch(() => toast.error("Failed to load meals"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = meals.filter((m) => {
    const matchCat = cat === "All" || m.category === cat;
    const matchSearch = m.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  function handleAddToCart(m: Meal) {
    add({ id: m.id, name: m.name, calories: m.calories, price: m.price, tag: m.tag ?? "", category: m.category });
    toast.success(`${m.name} added to cart`);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Browse Meals</h1>
        <p className="text-sm text-muted-foreground">Order from your approved diet plan.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search meals..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-2 flex-wrap">
          {categories.map((c) => (
            <Button key={c} size="sm" variant={cat === c ? "default" : "outline"} onClick={() => setCat(c)}>{c}</Button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">No meals found.</div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((m) => (
            <Card key={m.id} className="rounded-2xl p-5 border-border/60 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="font-semibold">{m.name}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{m.category}</div>
                </div>
                {m.tag && <Badge variant="secondary" className="text-xs">{m.tag}</Badge>}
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
                  <div className="text-sm font-semibold text-green-600">Available</div>
                </div>
              </div>
              <Button className="w-full" size="sm" onClick={() => handleAddToCart(m)}>
                <ShoppingCart className="h-4 w-4 mr-2" /> Add to Cart
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
