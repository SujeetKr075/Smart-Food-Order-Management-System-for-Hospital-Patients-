import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Minus, Plus, Trash2, AlertTriangle, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import { createOrder } from "@/lib/api/orders";
import { getPatientByUserId } from "@/lib/api/patients";

export const Route = createFileRoute("/patient/cart")({
  component: PatientCart,
});

function PatientCart() {
  const { items, remove, updateQty, clear, totalCalories, totalPrice } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const calWarning = totalCalories > 1800;

  async function checkout() {
    if (!user) return;
    setSubmitting(true);
    try {
      const patient = await getPatientByUserId(user.id);
      await createOrder(
        patient.id,
        items.map((i) => ({ meal_id: i.id, quantity: i.qty, price_at_order: i.price })),
        totalCalories,
        totalPrice
      );
      clear();
      toast.success("Order placed — awaiting doctor approval");
      navigate({ to: "/patient/orders" });
    } catch (err: any) {
      toast.error(err.message ?? "Failed to place order");
    } finally {
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="space-y-6 max-w-2xl">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Cart & Checkout</h1>
          <p className="text-sm text-muted-foreground">Review your order before placing.</p>
        </div>
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground gap-3">
          <ShoppingCart className="h-12 w-12 opacity-30" />
          <p>Your cart is empty. Browse meals to add items.</p>
          <Button variant="outline" onClick={() => navigate({ to: "/patient/meals" })}>Browse Meals</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Cart & Checkout</h1>
        <p className="text-sm text-muted-foreground">Review your order before placing.</p>
      </div>

      {calWarning && (
        <div className="flex items-center gap-2 rounded-xl border border-yellow-300 bg-yellow-50 dark:bg-yellow-900/20 px-4 py-3 text-sm text-yellow-700 dark:text-yellow-400">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          Total calories ({totalCalories} kcal) exceed your daily target of 1,800 kcal.
        </div>
      )}

      <div className="space-y-3">
        {items.map((item) => (
          <Card key={item.id} className="rounded-2xl p-4 border-border/60">
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1">
                <div className="font-medium">{item.name}</div>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="secondary" className="text-xs">{item.tag}</Badge>
                  <span className="text-xs text-muted-foreground">{item.calories} kcal each</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => updateQty(item.id, -1)}><Minus className="h-3 w-3" /></Button>
                <span className="w-6 text-center text-sm font-medium">{item.qty}</span>
                <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => updateQty(item.id, 1)}><Plus className="h-3 w-3" /></Button>
              </div>
              <div className="text-sm font-semibold w-16 text-right">${(item.price * item.qty).toFixed(2)}</div>
              <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => remove(item.id)}><Trash2 className="h-3 w-3" /></Button>
            </div>
          </Card>
        ))}
      </div>

      <Card className="rounded-2xl p-5 border-border/60">
        <div className="space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-muted-foreground">Total Calories</span><span className={calWarning ? "text-yellow-600 font-semibold" : "font-semibold"}>{totalCalories} kcal</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Items</span><span>{items.reduce((s, i) => s + i.qty, 0)}</span></div>
          <div className="flex justify-between border-t border-border/60 pt-2 font-semibold text-base"><span>Total</span><span>${totalPrice.toFixed(2)}</span></div>
        </div>
        <Button className="w-full mt-4" onClick={checkout} disabled={submitting}>
          {submitting ? "Placing order..." : "Place Order"}
        </Button>
        <p className="text-xs text-muted-foreground text-center mt-2">Order will be sent for doctor approval before preparation.</p>
      </Card>
    </div>
  );
}
