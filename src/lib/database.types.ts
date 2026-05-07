export type Role = "patient" | "doctor" | "kitchen" | "admin";
export type OrderStatus = "pending" | "approved" | "rejected" | "preparing" | "packed" | "out_for_delivery" | "delivered";
export type PatientStatus = "stable" | "monitoring" | "critical";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, "created_at">;
        Update: Partial<Omit<Profile, "id" | "created_at">>;
      };
      patients: {
        Row: Patient;
        Insert: Omit<Patient, "id" | "created_at">;
        Update: Partial<Omit<Patient, "id" | "created_at">>;
      };
      meals: {
        Row: Meal;
        Insert: Omit<Meal, "id" | "created_at">;
        Update: Partial<Omit<Meal, "id" | "created_at">>;
      };
      diet_plans: {
        Row: DietPlan;
        Insert: Omit<DietPlan, "id" | "created_at">;
        Update: Partial<Omit<DietPlan, "id" | "created_at">>;
      };
      diet_plan_meals: {
        Row: DietPlanMeal;
        Insert: Omit<DietPlanMeal, "id">;
        Update: Partial<Omit<DietPlanMeal, "id">>;
      };
      orders: {
        Row: Order;
        Insert: Omit<Order, "id" | "created_at">;
        Update: Partial<Omit<Order, "id" | "created_at">>;
      };
      order_items: {
        Row: OrderItem;
        Insert: Omit<OrderItem, "id">;
        Update: Partial<Omit<OrderItem, "id">>;
      };
      order_approvals: {
        Row: OrderApproval;
        Insert: Omit<OrderApproval, "id" | "created_at">;
        Update: Partial<Omit<OrderApproval, "id" | "created_at">>;
      };
      inventory: {
        Row: InventoryItem;
        Insert: Omit<InventoryItem, "id" | "created_at">;
        Update: Partial<Omit<InventoryItem, "id" | "created_at">>;
      };
      feedback: {
        Row: Feedback;
        Insert: Omit<Feedback, "id" | "created_at">;
        Update: Partial<Omit<Feedback, "id" | "created_at">>;
      };
    };
  };
}

export interface Profile {
  id: string;           // matches auth.users.id
  name: string;
  email: string;
  role: Role;
  hospital: string | null;
  avatar_url: string | null;
  created_at: string;
}

export interface Patient {
  id: string;
  user_id: string;      // FK → profiles.id
  ward: string | null;
  bed: string | null;
  diagnosis: string | null;
  allergies: string | null;
  blood_group: string | null;
  weight_kg: number | null;
  admission_date: string | null;
  attending_doctor_id: string | null;  // FK → profiles.id
  status: PatientStatus;
  diet_adherence: number;
  created_at: string;
}

export interface Meal {
  id: string;
  name: string;
  category: string;
  calories: number;
  protein_g: number | null;
  fat_g: number | null;
  carbs_g: number | null;
  tag: string | null;
  price: number;
  available: boolean;
  image_url: string | null;
  created_at: string;
}

export interface DietPlan {
  id: string;
  patient_id: string;   // FK → patients.id
  doctor_id: string;    // FK → profiles.id
  diet_type: string;
  calorie_limit: number;
  notes: string | null;
  breakfast_time: string | null;
  lunch_time: string | null;
  snack_time: string | null;
  dinner_time: string | null;
  created_at: string;
}

export interface DietPlanMeal {
  id: string;
  diet_plan_id: string; // FK → diet_plans.id
  meal_id: string;      // FK → meals.id
  allowed: boolean;     // true = allowed, false = restricted
}

export interface Order {
  id: string;
  patient_id: string;   // FK → patients.id
  status: OrderStatus;
  total_calories: number;
  total_price: number;
  notes: string | null;
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;     // FK → orders.id
  meal_id: string;      // FK → meals.id
  quantity: number;
  price_at_order: number;
}

export interface OrderApproval {
  id: string;
  order_id: string;     // FK → orders.id
  doctor_id: string;    // FK → profiles.id
  action: "approved" | "rejected";
  remarks: string | null;
  created_at: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  unit: string;
  stock: number;
  min_stock: number;
  created_at: string;
}

export interface Feedback {
  id: string;
  order_id: string;     // FK → orders.id
  patient_id: string;   // FK → patients.id
  rating: number;
  comment: string | null;
  type: "review" | "complaint";
  status: "open" | "resolved";
  created_at: string;
}
