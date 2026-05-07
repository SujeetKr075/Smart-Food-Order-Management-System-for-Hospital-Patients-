import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { getInventory, updateStock, isLowStock, isCriticalStock } from "@/lib/api/inventory";
import type { InventoryItem } from "@/lib/database.types";

export const Route = createFileRoute("/kitchen/inventory")({
  component: KitchenInventory,
});

function KitchenInventory() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getInventory()
      .then(setInventory)
      .catch(() => toast.error("Failed to load inventory"))
      .finally(() => setLoading(false));
  }, []);

  async function handleRestock(item: InventoryItem) {
    try {
      const newStock = item.min_stock * 3;
      const updated = await updateStock(item.id, newStock);
      setInventory((prev) => prev.map((i) => i.id === updated.id ? updated : i));
      toast.success(`${item.name} restocked to ${newStock} ${item.unit}`);
    } catch {
      toast.error("Failed to update stock");
    }
  }

  const lowCount = inventory.filter((i) => isLowStock(i)).length;

  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Inventory Management</h1>
        <p className="text-sm text-muted-foreground">Track ingredient availability and low stock alerts.</p>
      </div>

      {lowCount > 0 && (
        <div className="flex items-center gap-2 rounded-xl border border-yellow-300 bg-yellow-50 dark:bg-yellow-900/20 px-4 py-3 text-sm text-yellow-700 dark:text-yellow-400">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          {lowCount} ingredient{lowCount > 1 ? "s are" : " is"} low or critical. Meals using these will be auto-marked unavailable.
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {inventory.map((item) => {
          const critical = isCriticalStock(item);
          const low = isLowStock(item);
          const status = critical ? "critical" : low ? "low" : "ok";
          return (
            <Card key={item.id} className="rounded-2xl p-4 border-border/60">
              <div className="flex items-start justify-between mb-2">
                <div className="font-medium text-sm">{item.name}</div>
                <Badge className={
                  status === "ok" ? "bg-green-500/15 text-green-600" :
                  status === "low" ? "bg-yellow-500/15 text-yellow-600" :
                  "bg-red-500/15 text-red-600"
                }>
                  {status === "ok" ? "In Stock" : status === "low" ? "Low" : "Critical"}
                </Badge>
              </div>
              <div className="text-2xl font-semibold">{item.stock} <span className="text-sm font-normal text-muted-foreground">{item.unit}</span></div>
              <div className="text-xs text-muted-foreground mt-0.5">Min required: {item.min_stock} {item.unit}</div>
              <div className="mt-3 h-1.5 rounded-full bg-muted overflow-hidden">
                <div
                  className={`h-full rounded-full ${status === "ok" ? "bg-green-500" : status === "low" ? "bg-yellow-500" : "bg-red-500"}`}
                  style={{ width: `${Math.min(100, (item.stock / (item.min_stock * 2)) * 100)}%` }}
                />
              </div>
              <Button variant="outline" size="sm" className="w-full mt-3" onClick={() => handleRestock(item)}>
                Request Restock
              </Button>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
