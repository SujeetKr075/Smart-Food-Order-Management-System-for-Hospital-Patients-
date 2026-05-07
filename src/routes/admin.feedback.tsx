import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { getAllFeedback, resolveFeedback } from "@/lib/api/feedback";

export const Route = createFileRoute("/admin/feedback")({
  component: AdminFeedback,
});

function AdminFeedback() {
  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllFeedback()
      .then(setFeedbacks)
      .catch(() => toast.error("Failed to load feedback"))
      .finally(() => setLoading(false));
  }, []);

  async function handleResolve(id: string) {
    try {
      const updated = await resolveFeedback(id);
      setFeedbacks((prev) => prev.map((f) => f.id === id ? { ...f, status: updated.status } : f));
      toast.success("Marked as resolved");
    } catch {
      toast.error("Failed to resolve");
    }
  }

  const avgRating = feedbacks.length > 0
    ? (feedbacks.reduce((s, f) => s + f.rating, 0) / feedbacks.length).toFixed(1)
    : "0.0";
  const openComplaints = feedbacks.filter((f) => f.type === "complaint" && f.status === "open").length;
  const resolved = feedbacks.filter((f) => f.status === "resolved").length;

  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Feedback Monitoring</h1>
        <p className="text-sm text-muted-foreground">Manage complaints, ratings and issue resolution.</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <Card className="rounded-2xl p-5 border-border/60 text-center">
          <div className="text-3xl font-semibold">{avgRating}</div>
          <div className="flex justify-center gap-0.5 my-1">
            {[1,2,3,4,5].map((s) => <Star key={s} className={`h-4 w-4 ${s <= Math.round(Number(avgRating)) ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`} />)}
          </div>
          <div className="text-sm text-muted-foreground">Average Rating</div>
        </Card>
        <Card className="rounded-2xl p-5 border-border/60 text-center">
          <div className="text-3xl font-semibold text-red-600">{openComplaints}</div>
          <div className="text-sm text-muted-foreground mt-1">Open Complaints</div>
        </Card>
        <Card className="rounded-2xl p-5 border-border/60 text-center">
          <div className="text-3xl font-semibold text-green-600">{resolved}</div>
          <div className="text-sm text-muted-foreground mt-1">Resolved</div>
        </Card>
      </div>

      {feedbacks.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">No feedback submitted yet.</div>
      ) : (
        <div className="space-y-3">
          {feedbacks.map((f) => {
            const patientName = f.patients?.profiles?.name ?? "Unknown";
            return (
              <Card key={f.id} className="rounded-2xl p-5 border-border/60">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-sm">{patientName}</span>
                      <Badge className={f.type === "complaint" ? "bg-red-500/15 text-red-600" : "bg-blue-500/15 text-blue-600"}>{f.type}</Badge>
                    </div>
                    <div className="flex gap-0.5 mb-1">
                      {[1,2,3,4,5].map((s) => <Star key={s} className={`h-3.5 w-3.5 ${s <= f.rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`} />)}
                    </div>
                    <p className="text-sm text-muted-foreground">"{f.comment}"</p>
                    <p className="text-xs text-muted-foreground mt-1">{new Date(f.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge className={f.status === "resolved" ? "bg-green-500/15 text-green-600" : "bg-yellow-500/15 text-yellow-600"}>{f.status}</Badge>
                    {f.status === "open" && (
                      <Button size="sm" variant="outline" className="gap-1" onClick={() => handleResolve(f.id)}>
                        <CheckCircle2 className="h-3.5 w-3.5" /> Resolve
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
