import { requireAdmin } from "@/lib/supabase/server";

export async function PATCH(request: Request) {
  const { supabase, user, error } = await requireAdmin();
  if (!supabase || !user) return Response.json({ error: error ?? "Unauthorised" }, { status: 401 });
  const value = await request.json() as { id?: string; name?: string; is_active?: boolean };
  if (!value.id || (value.name === undefined && value.is_active === undefined)) return Response.json({ error: "Category id and an update are required." }, { status: 400 });
  const updates: { name?: string; slug?: string; is_active?: boolean } = {};
  if (value.name !== undefined) {
    const name = value.name.trim();
    if (!name || name.length > 80) return Response.json({ error: "Category name must be 1–80 characters." }, { status: 400 });
    updates.name = name;
    updates.slug = name.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }
  if (value.is_active !== undefined) {
    if (typeof value.is_active !== "boolean") return Response.json({ error: "Invalid visibility value." }, { status: 400 });
    updates.is_active = value.is_active;
  }
  const { data: category, error: updateError } = await supabase.from("categories").update(updates).eq("id", value.id).select("id, name, slug, parent_id, sort_order, is_active").single();
  if (updateError || !category) return Response.json({ error: updateError?.message ?? "Could not update category." }, { status: 400 });
  return Response.json({ category });
}

export async function POST(request: Request) {
  const { supabase, user, error } = await requireAdmin();
  if (!supabase || !user) return Response.json({ error: error ?? "Unauthorised" }, { status: 401 });
  const value = await request.json() as { name?: string; parent_id?: string | null };
  const name = value.name?.trim();
  if (!name || name.length > 80) return Response.json({ error: "Category name must be 1–80 characters." }, { status: 400 });
  const slug = name.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const { data: category, error: insertError } = await supabase.from("categories").insert({ name, slug, parent_id: value.parent_id ?? null }).select("id, name, slug, parent_id, sort_order, is_active").single();
  if (insertError || !category) return Response.json({ error: insertError?.message ?? "Could not add category." }, { status: 400 });
  return Response.json({ category });
}

export async function DELETE(request: Request) {
  const { supabase, user, error } = await requireAdmin();
  if (!supabase || !user) return Response.json({ error: error ?? "Unauthorised" }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return Response.json({ error: "Category id is required." }, { status: 400 });
  const { error: deleteError } = await supabase.from("categories").delete().eq("id", id);
  if (deleteError) return Response.json({ error: deleteError.message }, { status: 400 });
  return Response.json({ ok: true });
}
