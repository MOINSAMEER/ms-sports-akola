"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Category = { id: string; name: string; slug: string; parent_id: string | null; is_active: boolean };
type Image = { id: string; storage_path: string; alt_text: string | null; position: number };
type Product = { id: string; name: string; description: string; price: number | null; category_id: string; subcategory_id: string | null; is_visible: boolean; product_images: Image[] };
type PendingImage = { id: string; file: File; previewUrl: string };

const MAX_PRODUCT_IMAGES = 10;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const allowedImageTypes = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp", "image/avif"]);
const allowedImageExtensions = new Set(["jpg", "jpeg", "png", "webp", "avif"]);

export function AdminDashboard({ email, products: initialProducts, categories: initialCategories, setupError }: { email: string; products: Product[]; categories: Category[]; setupError: string | null }) {
  const router = useRouter();
  const [products, setProducts] = useState(initialProducts);
  const [categories, setCategories] = useState(initialCategories);
  const [editing, setEditing] = useState<Product | null>(null);
  const [section, setSection] = useState<"products" | "categories">("products");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const [pendingImages, setPendingImages] = useState<PendingImage[]>([]);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const visibleProducts = useMemo(() => products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase())), [products, search]);

  async function saveProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    const form = new FormData(event.currentTarget);
    form.delete("images");
    if ((editing?.product_images.length ?? 0) + pendingImages.length > MAX_PRODUCT_IMAGES) {
      setBusy(false); setMessage(`A product can have up to ${MAX_PRODUCT_IMAGES} images.`); return;
    }
    form.set("payload", JSON.stringify({
      id: editing?.id,
      name: String(form.get("name") ?? "").trim(), description: String(form.get("description") ?? "").trim(),
      price: form.get("price") ? Number(form.get("price")) : null, category_id: form.get("category_id"),
      subcategory_id: form.get("subcategory_id") || null, is_visible: form.get("is_visible") === "on",
      images: editing?.product_images ?? [],
    }));
    pendingImages.forEach(({ file }) => form.append("images", file, file.name));
    try {
      const response = await fetch("/api/admin/products", { method: "POST", body: form });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) { setMessage(result.error ?? "Could not save product. Please try again."); return; }
      setProducts((current) => [result.product, ...current.filter((product) => product.id !== result.product.id)]);
      clearPendingImages(); setEditing(null); setMessage("Product saved.");
    } catch {
      setMessage("Image upload failed. Check your connection and try again; your product images have not been saved.");
    } finally {
      setBusy(false);
    }
  }

  function clearPendingImages() {
    pendingImages.forEach(({ previewUrl }) => URL.revokeObjectURL(previewUrl));
    setPendingImages([]);
  }

  function addImageFiles(fileList: FileList | null) {
    if (!fileList || !editing) return;
    const additions: PendingImage[] = [];
    const errors: string[] = [];
    const existingCount = editing.product_images.length + pendingImages.length;

    for (const file of Array.from(fileList)) {
      const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
      if (file.size > MAX_IMAGE_BYTES) {
        errors.push(`${file.name} is larger than 5 MB.`);
        continue;
      }
      if (!allowedImageTypes.has(file.type.toLowerCase()) && !allowedImageExtensions.has(extension)) {
        errors.push(`${file.name} is not a supported image. Choose JPEG, JPG, PNG, WebP or AVIF.`);
        continue;
      }
      if (existingCount + additions.length >= MAX_PRODUCT_IMAGES) {
        errors.push(`A product can have up to ${MAX_PRODUCT_IMAGES} images.`);
        break;
      }
      const previewUrl = URL.createObjectURL(file);
      additions.push({ id: previewUrl, file, previewUrl });
    }

    setPendingImages((current) => [...current, ...additions]);
    setMessage(errors.join(" "));
  }

  function removePendingImage(image: PendingImage) {
    URL.revokeObjectURL(image.previewUrl);
    setPendingImages((current) => current.filter((item) => item.id !== image.id));
  }

  function openNewProduct() {
    clearPendingImages();
    setMessage("");
    setEditing({ id: "", name: "", description: "", price: null, category_id: "", subcategory_id: null, is_visible: true, product_images: [] });
  }

  function openEditProduct(product: Product) {
    clearPendingImages();
    setMessage("");
    setEditing(product);
  }

  function closeEditor() {
    clearPendingImages();
    setEditing(null);
  }

  async function deleteProduct(product: Product) {
    if (!window.confirm(`Delete “${product.name}” and its images?`)) return;
    const response = await fetch(`/api/admin/products?id=${encodeURIComponent(product.id)}`, { method: "DELETE" });
    const result = await response.json();
    if (!response.ok) { setMessage(result.error ?? "Could not delete product."); return; }
    setProducts(products.filter((item) => item.id !== product.id)); setMessage("Product deleted.");
  }

  async function changeVisibility(product: Product) {
    const response = await fetch("/api/admin/products", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: product.id, is_visible: !product.is_visible }) });
    if (!response.ok) { setMessage("Could not update visibility."); return; }
    setProducts(products.map((item) => item.id === product.id ? { ...item, is_visible: !item.is_visible } : item));
  }

  async function saveCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); const formElement = event.currentTarget; const formData = new FormData(formElement);
    const response = await fetch("/api/admin/categories", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: formData.get("name"), parent_id: formData.get("parent_id") || null }) });
    const result = await response.json();
    if (!response.ok) { setMessage(result.error ?? "Could not create category."); return; }
    setCategories([...categories, result.category]); setMessage("Category created."); formElement.reset();
  }

  async function deleteCategory(category: Category) {
    const response = await fetch(`/api/admin/categories?id=${encodeURIComponent(category.id)}`, { method: "DELETE" });
    const result = await response.json();
    if (!response.ok) { setMessage(result.error ?? "Could not delete category."); return; }
    setCategories(categories.filter((item) => item.id !== category.id)); setMessage("Category deleted.");
  }

  async function updateCategory(category: Category, updates: { name?: string; is_active?: boolean }) {
    const response = await fetch("/api/admin/categories", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: category.id, ...updates }) });
    const result = await response.json();
    if (!response.ok) { setMessage(result.error ?? "Could not update category."); return; }
    setCategories(categories.map((item) => item.id === category.id ? result.category : item)); setMessage("Category updated.");
  }

  async function signOut() {
    await fetch("/api/admin/logout", { method: "POST" }); router.push("/admin/login");
  }

  return <main className="admin-shell"><aside className="admin-sidebar"><Link href="/" className="admin-brand"><span className="brand-mark"><span>MS</span></span><span>MS SPORTS<small>AKOLA · ADMIN</small></span></Link><div className="admin-nav-label">WORKSPACE</div><button className={section === "products" ? "admin-nav active" : "admin-nav"} onClick={() => setSection("products")}>▦ <span>Products</span><b>{products.length}</b></button><button className={section === "categories" ? "admin-nav active" : "admin-nav"} onClick={() => setSection("categories")}>◇ <span>Categories</span><b>{categories.length}</b></button><div className="admin-sidebar-bottom"><span className="admin-status-dot" /> STORE CONNECTED <small>Supabase session active</small></div></aside><section className="admin-main"><header className="admin-topbar"><div><span>MS SPORTS AKOLA</span><i>/</i>{section === "products" ? "Products" : "Categories"}</div><div className="admin-user"><span>{email}</span><button onClick={signOut}>Sign out</button></div></header><div className="admin-content"><div className="admin-page-heading"><div><div className="eyebrow"><span className="red-dot" /> STORE INVENTORY</div><h1>{section === "products" ? "Products" : "Categories"}</h1><p>{section === "products" ? "Manage your catalog, pricing and storefront visibility." : "Organise products into categories and subcategories."}</p></div>{section === "products" && <button className="button button-red" onClick={openNewProduct}>＋ Add product</button>}</div>{setupError && <div className="admin-alert">{setupError}</div>}{message && <div className="admin-toast" role="status">{message}<button onClick={() => setMessage("")}>×</button></div>}
    {section === "products" ? <><div className="admin-metrics"><div><span>TOTAL PRODUCTS</span><b>{products.length.toString().padStart(2, "0")}</b></div><div><span>VISIBLE IN STORE</span><b>{products.filter((product) => product.is_visible).length.toString().padStart(2, "0")}</b></div></div><div className="admin-table-tools"><input aria-label="Search products" placeholder="⌕  Search products" value={search} onChange={(event) => setSearch(event.target.value)} /><span>{visibleProducts.length} PRODUCTS</span></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>PRODUCT</th><th>CATEGORY</th><th>PRICE</th><th>VISIBILITY</th><th /></tr></thead><tbody>{visibleProducts.map((product) => <tr key={product.id}><td><div className="admin-product-cell"><div className="admin-thumb" style={{ backgroundImage: product.product_images[0] ? `url('${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/product-images/${product.product_images[0].storage_path}')` : undefined }} /><span><b>{product.name}</b><small>{product.product_images.length} {product.product_images.length === 1 ? "image" : "images"}</small></span></div></td><td>{categories.find((category) => category.id === product.category_id)?.name ?? "—"}</td><td>{product.price == null ? "—" : `₹${product.price.toLocaleString("en-IN")}`}</td><td><button className={product.is_visible ? "visibility-toggle on" : "visibility-toggle"} aria-label={`${product.is_visible ? "Hide" : "Show"} ${product.name}`} onClick={() => changeVisibility(product)}><i /></button><small className="visibility-label">{product.is_visible ? "Visible" : "Hidden"}</small></td><td><button className="row-action" onClick={() => openEditProduct(product)}>Edit</button><button className="row-action danger" onClick={() => deleteProduct(product)}>Delete</button></td></tr>)}</tbody></table>{visibleProducts.length === 0 && <div className="admin-empty">No products found.</div>}</div></> : <div className="category-admin"><form onSubmit={saveCategory} className="category-create"><h2>Add a category</h2><label>Category name<input name="name" required maxLength={80} /></label><label>Parent category<select name="parent_id"><option value="">Top level category</option>{categories.filter((item) => !item.parent_id).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><button className="button button-red">Create category</button></form><div className="category-list"><h2>Current categories</h2>{categories.map((category) => <div key={category.id}><span>{category.parent_id ? "↳ " : "◇ "}{category.name}{!category.is_active && <small> · Hidden</small>}</span><button className="row-action" onClick={() => { const name = window.prompt("Category name", category.name); if (name?.trim() && name !== category.name) void updateCategory(category, { name }); }}>Edit</button><button className="row-action" onClick={() => updateCategory(category, { is_active: !category.is_active })}>{category.is_active ? "Hide" : "Show"}</button><button className="row-action danger" onClick={() => deleteCategory(category)}>Delete</button></div>)}</div></div>}</div></section>
    {editing && <div className="admin-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && closeEditor()}><section className="admin-editor" role="dialog" aria-modal="true" aria-labelledby="editor-title"><header><div><span>PRODUCT MANAGEMENT</span><h2 id="editor-title">{editing.id ? "Edit product" : "New product"}</h2></div><button onClick={closeEditor} aria-label="Close editor">×</button></header><form onSubmit={saveProduct}><div className="admin-editor-grid"><label>Product name<input name="name" defaultValue={editing.name} required maxLength={160} /></label><label>Category<select name="category_id" defaultValue={editing.category_id} required><option value="" disabled>Select category</option>{categories.filter((category) => !category.parent_id && category.is_active).map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label><label>Subcategory<select name="subcategory_id" defaultValue={editing.subcategory_id ?? ""}><option value="">None</option>{categories.filter((category) => category.parent_id && category.is_active).map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label><label>Price (INR)<input type="number" name="price" min="0" step="0.01" defaultValue={editing.price ?? ""} placeholder="Leave blank to enquire" /></label><label className="full-width">Description<textarea name="description" rows={4} maxLength={4000} defaultValue={editing.description} required /></label></div><div className="admin-image-field"><div><b>Product images</b><small>JPEG/JPG, PNG, WebP or AVIF · max 5 MB each · up to 10 images</small></div><div className="admin-image-previews">{editing.product_images.map((image) => <div key={image.id} className="admin-image-preview" style={{ backgroundImage: `url('${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/product-images/${image.storage_path}')` }}><button type="button" title="Remove image" disabled={busy} onClick={() => setEditing((current) => current ? { ...current, product_images: current.product_images.filter((item) => item.id !== image.id) } : current)}>×</button></div>)}{pendingImages.map((image) => <div key={image.id} className="admin-image-preview" style={{ backgroundImage: `url('${image.previewUrl}')` }}><button type="button" title={`Remove ${image.file.name}`} disabled={busy} onClick={() => removePendingImage(image)}>×</button></div>)}<label className="admin-add-image">＋<span>Add images</span><input ref={imageInputRef} type="file" accept="image/jpeg,image/jpg,.jpg,.jpeg,image/png,.png,image/webp,.webp,image/avif,.avif" multiple disabled={busy} onChange={(event) => { addImageFiles(event.currentTarget.files); event.currentTarget.value = ""; }} /></label></div></div><label className="visibility-check"><input type="checkbox" name="is_visible" defaultChecked={editing.is_visible} /> Show this product in the storefront</label>{message && <div className="admin-alert">{message}</div>}<footer><button type="button" className="admin-cancel" onClick={closeEditor}>Cancel</button><button className="button button-red" disabled={busy}>{busy ? "Saving…" : "Save product"}</button></footer></form></section></div>}</main>;
}
