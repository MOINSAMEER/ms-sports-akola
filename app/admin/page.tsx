import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { requireAdmin } from "@/lib/supabase/server";
import { AdminDashboard } from "./dashboard";

export default function AdminPage() {
  return <Suspense fallback={<main className="admin-page"><p>Loading store administration…</p></main>}><AdminContent /></Suspense>;
}

async function AdminContent() {
  await connection();
  const { supabase, user, error } = await requireAdmin();
  if (!user || !supabase) redirect("/admin/login");
  const [{ data: products }, { data: categories }] = await Promise.all([
    supabase.from("products").select("id, name, description, price, category_id, subcategory_id, is_visible, product_images(id, storage_path, alt_text, position)").order("updated_at", { ascending: false }),
    supabase.from("categories").select("id, name, slug, parent_id, sort_order, is_active").order("sort_order"),
  ]);
  return <AdminDashboard email={user.email ?? ""} products={products ?? []} categories={categories ?? []} setupError={error} />;
}
