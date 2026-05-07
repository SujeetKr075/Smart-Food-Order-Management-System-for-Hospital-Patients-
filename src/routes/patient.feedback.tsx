import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Star, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { submitFeedback } from "@/lib/api/feedback";
import { getOrdersByPatient } from "@/lib/api/orders";
import { getPatientByUserId } from "@/lib/api/patients";
import { useAuth } from "@/lib/auth-context";
import type { OrderWithItems } from "@/lib/api/orders";

export const Route = createFileRoute("/patient/feedback")({
  component: PatientFeedback,
});

function StarRating({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((s) => (
        <button key={s} type="button" onClick={() => onChange(s)}>
          <Star className={`h-5 w-5 ${s <= value ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`} />
        </button>
      ))}
    </div>
  );
}

function PatientFeedback() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [patientId, setPatientId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");
  const [selectedOrder, setSelectedOrder] = useState("");
  const [complaint, setComplaint] = useState("");
  const [complaintType, setComplaintType] = useState("Wrong meal delivered");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    getPatientByUserId(user.id).then((patient) => {
      setPatientId(patient.id);
      return getOrdersByPatient(patient.id);
    }).then((o) => {
      setOrders(o.filter((ord) => ord.status === "delivered"));
      if (o.length > 0) setSelectedOrder(o[0].id);
    }).catch(() => toast.error("Failed to load orders"))
      .finally(() => setLoading(false));
  }, [user]);

  async function handleReview(e: React.FormEvent) {
    e.preventDefault();
    if (!patientId || !selectedOrder) return;
    if (rating === 0) return toast.error("Please select a rating");
    setSubmitting(true);
    try {
      await submitFeedback({ order_id: selectedOrder, patient_id: patientId, rating, comment: review, type: "review", status: "open" });
      toast.success("Review submitted");
      setRating(0); setReview("");
    } catch (err: any) {
      toast.error(err.message ?? "Failed to submit review");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleComplaint(e: React.FormEvent) {
    e.preventDefault();
    if (!patientId || !selectedOrder) return;
    setSubmitting(true);
    try {
      await submitFeedback({ order_id: selectedOrder, patient_id: patientId, rating: 1, comment: `${complaintType}: ${complaint}`, type: "complaint", status: "open" });
      toast.success("Complaint submitted — we'll respond within 24 hours");
      setComplaint("");
    } catch (err: any) {
      toast.error(err.message ?? "Failed to submit complaint");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Feedback & Complaints</h1>
        <p className="text-sm text-muted-foreground">Help us improve your meal experience.</p>
      </div>

      <Card className="rounded-2xl p-5 border-border/60">
        <div className="font-semibold mb-4">Rate a Recent Meal</div>
        <form className="space-y-4" onSubmit={handleReview}>
          <div className="space-y-2">
            <Label>Select Order</Label>
            <select className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={selectedOrder} onChange={(e) => setSelectedOrder(e.target.value)}>
              {orders.length === 0 ? <option>No delivered orders yet</option> : orders.map((o) => (
                <option key={o.id} value={o.id}>{o.id.slice(0, 8).toUpperCase()} — {o.order_items?.[0] && (o.order_items[0] as any).meals?.name}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2"><Label>Rating</Label><StarRating value={rating} onChange={setRating} /></div>
          <div className="space-y-2"><Label>Review</Label><Textarea placeholder="How was the meal quality, taste, and delivery?" value={review} onChange={(e) => setReview(e.target.value)} /></div>
          <Button type="submit" disabled={submitting || orders.length === 0}>{submitting ? "Submitting..." : "Submit Review"}</Button>
        </form>
      </Card>

      <Card className="rounded-2xl p-5 border-border/60">
        <div className="font-semibold mb-4">Submit a Complaint</div>
        <form className="space-y-4" onSubmit={handleComplaint}>
          <div className="space-y-2">
            <Label>Issue Type</Label>
            <select className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={complaintType} onChange={(e) => setComplaintType(e.target.value)}>
              {["Wrong meal delivered", "Late delivery", "Food quality issue", "Dietary restriction violated", "Other"].map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="space-y-2"><Label>Description</Label><Textarea required placeholder="Describe the issue in detail..." value={complaint} onChange={(e) => setComplaint(e.target.value)} /></div>
          <Button type="submit" variant="destructive" disabled={submitting || orders.length === 0}>{submitting ? "Submitting..." : "Submit Complaint"}</Button>
        </form>
      </Card>
    </div>
  );
}
