import { randomUUID } from "node:crypto";
import { requireAdmin } from "@/lib/supabase/server";

const bucket = "product-images";
const maxFileSize = 5 * 1024 * 1024;
const maxRequestSize = 54 * 1024 * 1024;

async function detectImageType(file: File): Promise<string | null> {
  const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if ([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((byte, index) => bytes[index] === byte)) return "image/png";
  if (String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP") return "image/webp";
  if (["ftypavif", "ftypavis"].includes(String.fromCharCode(...bytes.slice(4, 12)))) return "image/avif";
  return null;
}

type ProductPayload = {
  id?: string; name: string; description: string; price: number | null; category_id: string;
  subcategory_id: string | null; is_visible: boolean;
  images: { id: string; storage_path: string }[];
};

function validProduct(value: unknown): value is ProductPayload {
  if (!value || typeof value !== "object") return false;
  const p = value as Partial<ProductPayload>;
  return typeof p.name === "string" && p.name.trim().length > 0 && p.name.length <= 160 &&
    typeof p.description === "string" && p.description.length <= 4000 &&
    (p.price === null || (typeof p.price === "number" && Number.isFinite(p.price) && p.price >= 0)) &&
    typeof p.category_id === "string" && (p.subcategory_id === null || typeof p.subcategory_id === "string") &&
    typeof p.is_visible === "boolean" &&
    Array.isArray(p.images) && p.images.length <= 10 && p.images.every((image) => typeof image?.id === "string" && typeof image?.storage_path === "string");
}

export async function POST(request: Request) {
  const { supabase, user, error } = await requireAdmin();
  if (!supabase || !user) return Response.json({ error: error ?? "Unauthorised" }, { status: 401 });
  const contentLength = Number(request.headers.get("content-length"));
  if (!Number.isFinite(contentLength) || contentLength <= 0 || contentLength > maxRequestSize) return Response.json({ error: "The upload request is too large." }, { status: 413 });
  const form = await request.formData();
  let payload: ProductPayload;
  try { payload = JSON.parse(String(form.get("payload") ?? "")) as ProductPayload; } catch { return Response.json({ error: "Invalid product data." }, { status: 400 }); }
  if (!validProduct(payload)) return Response.json({ error: "Product fields are invalid." }, { status: 400 });
  const files = form.getAll("images").filter((value): value is File => value instanceof File && value.size > 0);
  if (files.length + payload.images.length > 10) return Response.json({ error: "A product can have up to 10 images." }, { status: 400 });
  if (files.some((file) => file.size > maxFileSize)) return Response.json({ error: "Each image must be no larger than 5 MB." }, { status: 400 });
  const detectedTypes = await Promise.all(files.map(detectImageType));
  if (detectedTypes.some((type) => type === null)) return Response.json({ error: "Images must be valid JPEG/JPG, PNG, WebP or AVIF files." }, { status: 400 });

  const productValues = { name: payload.name.trim(), description: payload.description.trim(), price: payload.price, category_id: payload.category_id, subcategory_id: payload.subcategory_id, is_visible: payload.is_visible };
  let productId = payload.id;
  if (productId) {
    const { error: updateError } = await supabase.from("products").update(productValues).eq("id", productId);
    if (updateError) return Response.json({ error: updateError.message }, { status: 400 });
  } else {
    const { data, error: insertError } = await supabase.from("products").insert(productValues).select("id").single();
    if (insertError || !data) return Response.json({ error: insertError?.message ?? "Could not create product." }, { status: 400 });
    productId = data.id;
  }

  const submittedIds = new Set(payload.images.map((image) => image.id));
  const { data: oldImages } = await supabase.from("product_images").select("id, storage_path").eq("product_id", productId);
  const removed = (oldImages ?? []).filter((image) => !submittedIds.has(image.id));
  if (removed.length) {
    await supabase.storage.from(bucket).remove(removed.map((image) => image.storage_path));
    await supabase.from("product_images").delete().in("id", removed.map((image) => image.id));
  }

  const uploadedPaths: string[] = [];
  for (const [index, file] of files.entries()) {
    const contentType = detectedTypes[index]!;
    const ext = contentType === "image/jpeg" ? "jpg" : contentType.split("/")[1];
    const path = `${productId}/${randomUUID()}.${ext}`;
    const { error: uploadError } = await supabase.storage.from(bucket).upload(path, file, { contentType, upsert: false });
    if (uploadError) {
      if (uploadedPaths.length) await supabase.storage.from(bucket).remove(uploadedPaths);
      return Response.json({ error: uploadError.message }, { status: 400 });
    }
    uploadedPaths.push(path);
  }
  if (uploadedPaths.length) {
    const start = (oldImages ?? []).filter((image) => submittedIds.has(image.id)).length;
    const { error: imageError } = await supabase.from("product_images").insert(uploadedPaths.map((storage_path, index) => ({ product_id: productId, storage_path, alt_text: payload.name, position: start + index })));
    if (imageError) {
      await supabase.storage.from(bucket).remove(uploadedPaths);
      return Response.json({ error: imageError.message }, { status: 400 });
    }
  }
  const { data: product, error: fetchError } = await supabase.from("products").select("id, name, description, price, category_id, subcategory_id, is_visible, product_images(id, storage_path, alt_text, position)").eq("id", productId).single();
  if (fetchError || !product) return Response.json({ error: fetchError?.message ?? "Saved, but could not reload product." }, { status: 500 });
  return Response.json({ product });
}

export async function PATCH(request: Request) {
  const { supabase, user, error } = await requireAdmin();
  if (!supabase || !user) return Response.json({ error: error ?? "Unauthorised" }, { status: 401 });
  const value = await request.json() as { id?: string; is_visible?: boolean };
  if (!value.id || typeof value.is_visible !== "boolean") return Response.json({ error: "Invalid visibility request." }, { status: 400 });
  const { error: updateError } = await supabase.from("products").update({ is_visible: value.is_visible }).eq("id", value.id);
  if (updateError) return Response.json({ error: updateError.message }, { status: 400 });
  return Response.json({ ok: true });
}

export async function DELETE(request: Request) {
  const { supabase, user, error } = await requireAdmin();
  if (!supabase || !user) return Response.json({ error: error ?? "Unauthorised" }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return Response.json({ error: "Product id is required." }, { status: 400 });
  const { data: images } = await supabase.from("product_images").select("storage_path").eq("product_id", id);
  const { error: deleteError } = await supabase.from("products").delete().eq("id", id);
  if (deleteError) return Response.json({ error: deleteError.message }, { status: 400 });
  if (images?.length) await supabase.storage.from(bucket).remove(images.map((image) => image.storage_path));
  return Response.json({ ok: true });
}
