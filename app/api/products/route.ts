import { createClient } from "@supabase/supabase-js";
import { connection } from "next/server";

export async function GET() {
  await connection();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !publishableKey) return Response.json({ products: null });

  const supabase = createClient(url, publishableKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await supabase.from("products").select("id, name, description, price, category:categories!products_category_id_fkey(name), subcategory:categories!products_subcategory_id_fkey(name), product_images(id, storage_path, position)").eq("is_visible", true).order("updated_at", { ascending: false });
  if (error) return Response.json({ error: "Could not load the store catalog." }, { status: 503 });
  const products = (data ?? []).map((product) => {
    const category = Array.isArray(product.category) ? product.category[0] : product.category;
    const subcategory = Array.isArray(product.subcategory) ? product.subcategory[0] : product.subcategory;
    return {
      id: product.id, name: product.name, description: product.description,
      category: category?.name ?? "Sports", type: subcategory?.name ?? category?.name ?? "Sports gear",
      price: product.price == null ? null : Number(product.price),
      images: [...product.product_images].sort((a, b) => a.position - b.position).map((item) => supabase.storage.from("product-images").getPublicUrl(item.storage_path).data.publicUrl),
    };
  });
  return Response.json({ products });
}
