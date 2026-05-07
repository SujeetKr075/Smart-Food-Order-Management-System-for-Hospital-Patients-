-- ============================================================
-- MediMeal — Supabase SQL Schema
-- Run this entire file in: Supabase Dashboard → SQL Editor
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ── 1. PROFILES ──────────────────────────────────────────────
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  name        text not null,
  email       text not null unique,
  role        text not null check (role in ('patient','doctor','kitchen','admin')),
  hospital    text,
  avatar_url  text,
  created_at  timestamptz default now()
);

-- ── 2. PATIENTS ───────────────────────────────────────────────
create table public.patients (
  id                   uuid primary key default uuid_generate_v4(),
  user_id              uuid not null references public.profiles(id) on delete cascade,
  ward                 text,
  bed                  text,
  diagnosis            text,
  allergies            text,
  blood_group          text,
  weight_kg            numeric,
  admission_date       date,
  attending_doctor_id  uuid references public.profiles(id),
  status               text default 'stable' check (status in ('stable','monitoring','critical')),
  diet_adherence       integer default 100,
  created_at           timestamptz default now()
);

-- ── 3. MEALS ──────────────────────────────────────────────────
create table public.meals (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  category    text not null,
  calories    integer not null,
  protein_g   numeric,
  fat_g       numeric,
  carbs_g     numeric,
  tag         text,
  price       numeric not null,
  available   boolean default true,
  image_url   text,
  created_at  timestamptz default now()
);

-- ── 4. DIET PLANS ─────────────────────────────────────────────
create table public.diet_plans (
  id              uuid primary key default uuid_generate_v4(),
  patient_id      uuid not null references public.patients(id) on delete cascade,
  doctor_id       uuid not null references public.profiles(id),
  diet_type       text not null,
  calorie_limit   integer not null,
  notes           text,
  breakfast_time  time,
  lunch_time      time,
  snack_time      time,
  dinner_time     time,
  created_at      timestamptz default now()
);

-- ── 5. DIET PLAN MEALS ────────────────────────────────────────
create table public.diet_plan_meals (
  id            uuid primary key default uuid_generate_v4(),
  diet_plan_id  uuid not null references public.diet_plans(id) on delete cascade,
  meal_id       uuid not null references public.meals(id) on delete cascade,
  allowed       boolean not null
);

-- ── 6. ORDERS ─────────────────────────────────────────────────
create table public.orders (
  id               uuid primary key default uuid_generate_v4(),
  patient_id       uuid not null references public.patients(id) on delete cascade,
  status           text default 'pending' check (status in ('pending','approved','rejected','preparing','packed','out_for_delivery','delivered')),
  total_calories   integer default 0,
  total_price      numeric default 0,
  notes            text,
  created_at       timestamptz default now()
);

-- ── 7. ORDER ITEMS ────────────────────────────────────────────
create table public.order_items (
  id              uuid primary key default uuid_generate_v4(),
  order_id        uuid not null references public.orders(id) on delete cascade,
  meal_id         uuid not null references public.meals(id),
  quantity        integer not null default 1,
  price_at_order  numeric not null
);

-- ── 8. ORDER APPROVALS ────────────────────────────────────────
create table public.order_approvals (
  id          uuid primary key default uuid_generate_v4(),
  order_id    uuid not null references public.orders(id) on delete cascade,
  doctor_id   uuid not null references public.profiles(id),
  action      text not null check (action in ('approved','rejected')),
  remarks     text,
  created_at  timestamptz default now()
);

-- ── 9. INVENTORY ──────────────────────────────────────────────
create table public.inventory (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  unit        text not null,
  stock       numeric not null default 0,
  min_stock   numeric not null default 5,
  created_at  timestamptz default now()
);

-- ── 10. FEEDBACK ──────────────────────────────────────────────
create table public.feedback (
  id          uuid primary key default uuid_generate_v4(),
  order_id    uuid not null references public.orders(id) on delete cascade,
  patient_id  uuid not null references public.patients(id) on delete cascade,
  rating      integer not null check (rating between 1 and 5),
  comment     text,
  type        text not null check (type in ('review','complaint')),
  status      text default 'open' check (status in ('open','resolved')),
  created_at  timestamptz default now()
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

alter table public.profiles       enable row level security;
alter table public.patients        enable row level security;
alter table public.meals           enable row level security;
alter table public.diet_plans      enable row level security;
alter table public.diet_plan_meals enable row level security;
alter table public.orders          enable row level security;
alter table public.order_items     enable row level security;
alter table public.order_approvals enable row level security;
alter table public.inventory       enable row level security;
alter table public.feedback        enable row level security;

-- Helper function to get current user role
create or replace function public.get_my_role()
returns text language sql stable as $$
  select role from public.profiles where id = auth.uid()
$$;

-- PROFILES: users can read all, update only own
create policy "profiles_select" on public.profiles for select using (true);
create policy "profiles_insert" on public.profiles for insert with check (id = auth.uid());
create policy "profiles_update" on public.profiles for update using (id = auth.uid());

-- PATIENTS: patients see own, doctors/admin/kitchen see all
create policy "patients_select" on public.patients for select using (
  user_id = auth.uid() or get_my_role() in ('doctor','admin','kitchen')
);
create policy "patients_insert" on public.patients for insert with check (user_id = auth.uid());
create policy "patients_update" on public.patients for update using (
  user_id = auth.uid() or get_my_role() in ('doctor','admin')
);

-- MEALS: everyone can read, only admin can write
create policy "meals_select" on public.meals for select using (true);
create policy "meals_write" on public.meals for all using (get_my_role() = 'admin');

-- DIET PLANS: patients see own, doctors/admin see all
create policy "diet_plans_select" on public.diet_plans for select using (
  exists (select 1 from public.patients p where p.id = patient_id and p.user_id = auth.uid())
  or get_my_role() in ('doctor','admin')
);
create policy "diet_plans_write" on public.diet_plans for all using (
  get_my_role() in ('doctor','admin')
);

-- DIET PLAN MEALS: same as diet plans
create policy "diet_plan_meals_select" on public.diet_plan_meals for select using (true);
create policy "diet_plan_meals_write" on public.diet_plan_meals for all using (
  get_my_role() in ('doctor','admin')
);

-- ORDERS: patients see own, others see all
create policy "orders_select" on public.orders for select using (
  exists (select 1 from public.patients p where p.id = patient_id and p.user_id = auth.uid())
  or get_my_role() in ('doctor','admin','kitchen')
);
create policy "orders_insert" on public.orders for insert with check (
  exists (select 1 from public.patients p where p.id = patient_id and p.user_id = auth.uid())
);
create policy "orders_update" on public.orders for update using (
  get_my_role() in ('doctor','admin','kitchen')
);

-- ORDER ITEMS: same as orders
create policy "order_items_select" on public.order_items for select using (true);
create policy "order_items_insert" on public.order_items for insert with check (true);

-- ORDER APPROVALS: doctors and admin
create policy "approvals_select" on public.order_approvals for select using (
  doctor_id = auth.uid() or get_my_role() = 'admin'
);
create policy "approvals_insert" on public.order_approvals for insert with check (
  get_my_role() in ('doctor','admin')
);

-- INVENTORY: kitchen and admin
create policy "inventory_select" on public.inventory for select using (
  get_my_role() in ('kitchen','admin')
);
create policy "inventory_write" on public.inventory for all using (
  get_my_role() in ('kitchen','admin')
);

-- FEEDBACK: patients see own, admin sees all
create policy "feedback_select" on public.feedback for select using (
  exists (select 1 from public.patients p where p.id = patient_id and p.user_id = auth.uid())
  or get_my_role() = 'admin'
);
create policy "feedback_insert" on public.feedback for insert with check (
  exists (select 1 from public.patients p where p.id = patient_id and p.user_id = auth.uid())
);
create policy "feedback_update" on public.feedback for update using (get_my_role() = 'admin');

-- ============================================================
-- SEED DATA — Sample meals and inventory
-- ============================================================

insert into public.meals (name, category, calories, protein_g, fat_g, carbs_g, tag, price, available) values
  ('Grilled Salmon Bowl',    'High-Protein', 540, 42, 18, 35, 'Heart-friendly',  12.50, true),
  ('Diabetic Veggie Plate',  'Diabetic',     320, 14,  8, 48, 'Low-GI',           9.00, true),
  ('Renal-Safe Chicken',     'Renal',        410, 38, 12, 28, 'Low-Potassium',   11.00, true),
  ('Low-Sodium Pasta',       'Cardiac',      460, 16, 10, 72, 'Low-Sodium',       8.50, true),
  ('Pediatric Fruit Bowl',   'Pediatric',    220,  4,  2, 52, 'Vitamin-rich',     6.00, true),
  ('Post-Op Soft Meal',      'Recovery',     380, 22,  8, 48, 'Soft Diet',       10.00, true);

insert into public.inventory (name, unit, stock, min_stock) values
  ('Salmon Fillet',      'kg',    12, 5),
  ('Brown Rice',         'kg',     3, 5),
  ('Broccoli',           'kg',     8, 3),
  ('Chicken Breast',     'kg',     2, 4),
  ('Whole Wheat Pasta',  'kg',    15, 5),
  ('Low-fat Yogurt',     'units',  1, 10),
  ('Lentils',            'kg',    20, 5),
  ('Olive Oil',          'L',      4, 2);

-- ============================================================
-- REALTIME — Enable for live order tracking
-- ============================================================
alter publication supabase_realtime add table public.orders;
alter publication supabase_realtime add table public.order_approvals;
