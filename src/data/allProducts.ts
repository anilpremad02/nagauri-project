import menData from "./MenData.json";
import womenData from "./WomenData.json";
import oneGramData from "./oneGram.json";

export type ProductSource = "men" | "women" | "oneGram";

interface RawProduct {
  id: number;
  name: string;
  category: string;
  rating: number;
  reviews: number;
  oldprice: number;
  price: number;
  discount: number;
  SKU: string;
  "item-Remaining "?: number;
  "item-Remaining"?: number;
  Type: string;
  description: string;
  specificaions: string;
  image?: string[];
}

export interface Product {
  uid: string;
  source: ProductSource;
  id: number;
  name: string;
  category: string;
  images: string[];
  image: string;
  price: number;
  oldPrice: number;
  discount: number;
  rating: number;
  reviews: number;
  remaining: number;
  sku: string;
  type: string;
  description: string;
  specifications: string;
}

const toPath = (p: string | null | undefined): string => {
  return String(p || "").replace(/^\.\//, "/");
};

const clean = (item: RawProduct, source: ProductSource): Product => {
  const images = (item.image || []).map(toPath);

  return {
    uid: `${source}-${item.id}`,
    source,
    id: item.id,
    name: item.name,
    category: item.category,
    images,
    image: images[0] || "",
    price: item.price,
    oldPrice: item.oldprice,
    discount: item.discount,
    rating: item.rating,
    reviews: item.reviews,
    remaining: item["item-Remaining "] ?? item["item-Remaining"] ?? 0,
    sku: item.SKU,
    type: item.Type,
    description: item.description,
    specifications: item.specificaions,
  };
};

export const allProducts: Product[] = [
  ...(menData as RawProduct[]).map((item) => clean(item, "men")),
  ...(womenData as RawProduct[]).map((item) => clean(item, "women")),
  ...(oneGramData as RawProduct[]).map((item) => clean(item, "oneGram")),
];

export const getProduct = (
  source: ProductSource,
  id: string | number,
): Product | undefined => {
  return allProducts.find(
    (p) => p.source === source && String(p.id) === String(id),
  );
};

export const getRelated = (product: Product, min: number = 4): Product[] => {
  const others = allProducts.filter((p) => p.uid !== product.uid);

  const same = others.filter((p) => p.category === product.category);

  if (same.length >= min) return same;

  const rest = others.filter((p) => p.category !== product.category);

  return [...same, ...rest].slice(0, Math.max(min, same.length));
};