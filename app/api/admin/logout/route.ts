import { requireAdmin } from "@/lib/supabase/server";

export async function POST() {
  const { supabase } = await requireAdmin();
  if (supabase) await supabase.auth.signOut();
  return Response.json({ ok: true });
}
