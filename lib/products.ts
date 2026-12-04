export type ProductCategory =
  | "Cricket Bats"
  | "Balls"
  | "Stumps"
  | "Trackpants"
  | "Gloves"
  | "Shoes"
  | "Inners"
  | "Tights"
  | "Supporters";

export type Product = {
  id: string;
  name: string;
  category: string;
  type: string;
  description: string;
  images: string[];
  badge?: string;
  featured?: boolean;
  price?: number | null;
};

// Demo catalog: replace image URLs and product records through the future admin workflow.
// Prices are intentionally omitted until confirmed by the store.
export const products: Product[] = [
  { id: "bat-tennis", name: "Tennis Cricket Bat", category: "Cricket Bats", type: "Tennis", description: "Balanced profile for confident timing and big hits in tennis ball cricket.", images: ["https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=1000&q=85", "https://images.unsplash.com/photo-1624526267942-ab0ff8a3e972?auto=format&fit=crop&w=1000&q=85"], badge: "PLAYER FAVOURITE", featured: true },
  { id: "bat-turf", name: "Turf Cricket Bat", category: "Cricket Bats", type: "Turf", description: "A versatile bat profile for turf and hard-ball sessions.", images: ["https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=1000&q=85", "https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=1000&q=85"] },
  { id: "bat-half-pitch", name: "Half Pitch Bat", category: "Cricket Bats", type: "Half Pitch", description: "Made for quick hands and fast scoring on the half pitch.", images: ["https://images.unsplash.com/photo-1624526267942-ab0ff8a3e972?auto=format&fit=crop&w=1000&q=85", "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=1000&q=85"] },
  { id: "ball-heavy", name: "Heavy Tennis Ball", category: "Balls", type: "Heavy", description: "A heavier feel for players who want a solid drive and bounce.", images: ["https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=1000&q=85", "https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?auto=format&fit=crop&w=1000&q=85"], featured: true },
  { id: "ball-lite", name: "Lite Tennis Ball", category: "Balls", type: "Lite", description: "A lighter option for fast-paced tennis cricket matches.", images: ["https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?auto=format&fit=crop&w=1000&q=85", "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=1000&q=85"] },
  { id: "ball-ultralite", name: "Ultralite Ball", category: "Balls", type: "Ultralite", description: "Easy handling and a lively feel for everyday play.", images: ["https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=1000&q=85", "https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?auto=format&fit=crop&w=1000&q=85"] },
  { id: "stumps-pvc", name: "PVC Stumps", category: "Stumps", type: "PVC", description: "Lightweight, easy-to-carry stumps for practice and match days.", images: ["https://images.unsplash.com/photo-1562077772-3bd90403f7f0?auto=format&fit=crop&w=1000&q=85", "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=1000&q=85"] },
  { id: "stumps-wood", name: "Wooden Stumps", category: "Stumps", type: "Wooden", description: "Classic wooden stumps for your cricket setup.", images: ["https://images.unsplash.com/photo-1562077772-3bd90403f7f0?auto=format&fit=crop&w=1000&q=85", "https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=1000&q=85"] },
  { id: "track-techno", name: "Techno Sports Trackpants", category: "Trackpants", type: "Techno Sports", description: "Training-ready trackpants for warm-ups and off-field comfort.", images: ["https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=1000&q=85", "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1000&q=85"] },
  { id: "track-sportssun", name: "Sportssun Trackpants", category: "Trackpants", type: "Sportssun", description: "Comfortable everyday sportswear from Sportssun.", images: ["https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1000&q=85", "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=1000&q=85"] },
  { id: "track-chs", name: "CHS Trackpants", category: "Trackpants", type: "CHS", description: "A practical training staple from CHS.", images: ["https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=1000&q=85", "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1000&q=85"] },
  { id: "glove-wicket", name: "Wicket Keeping Gloves", category: "Gloves", type: "Wicket Keeping", description: "Secure grip and comfortable protection behind the stumps.", images: ["https://images.unsplash.com/photo-1580748141549-71748dbe0a9e?auto=format&fit=crop&w=1000&q=85", "https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=1000&q=85"] },
  { id: "glove-batting", name: "Cricket Batting Gloves", category: "Gloves", type: "Cricket Batting", description: "A comfortable fit to help you stay focused at the crease.", images: ["https://images.unsplash.com/photo-1580748141549-71748dbe0a9e?auto=format&fit=crop&w=1000&q=85", "https://images.unsplash.com/photo-1624526267942-ab0ff8a3e972?auto=format&fit=crop&w=1000&q=85"], featured: true },
  { id: "shoes", name: "Cricket Shoes", category: "Shoes", type: "Performance footwear", description: "Find your footing with cricket footwear selected for match day.", images: ["https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=85", "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?auto=format&fit=crop&w=1000&q=85"] },
  { id: "inners", name: "Sports Inners", category: "Inners", type: "Performance wear", description: "Lightweight base layers for comfortable training.", images: ["https://images.unsplash.com/photo-1506629905607-d9a6ec9b0be2?auto=format&fit=crop&w=1000&q=85", "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1000&q=85"] },
  { id: "tights", name: "Sports Tights", category: "Tights", type: "Performance wear", description: "Flexible support for warm-ups, training and recovery.", images: ["https://images.unsplash.com/photo-1506629905607-d9a6ec9b0be2?auto=format&fit=crop&w=1000&q=85", "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=1000&q=85"] },
  { id: "supporter", name: "Cricket Supporter", category: "Supporters", type: "Protective gear", description: "Essential protective support for your cricket kit.", images: ["https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1000&q=85", "https://images.unsplash.com/photo-1506629905607-d9a6ec9b0be2?auto=format&fit=crop&w=1000&q=85"] },
];

export const categories: ProductCategory[] = ["Cricket Bats", "Balls", "Stumps", "Trackpants", "Gloves", "Shoes", "Inners", "Tights", "Supporters"];
