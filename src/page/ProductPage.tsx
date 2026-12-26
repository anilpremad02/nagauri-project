
import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { allProducts } from "../data/allProducts";
import type { Product, ProductSource } from "../data/allProducts";
import "../styles/ProductPage.css";

const formatPrice = (n: number): string =>
  `₹${Number(n).toLocaleString("en-IN")}`;

const norm = (s: string | null | undefined): string =>
  String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");

interface CartItem {
  uid: string;
  source: ProductSource;
  id: number;
  name: string;
  image: string;
  price: number;
  oldPrice: number;
  qty: number;
}

interface TypeFilter {
  value: ProductType;
  label: string;
}

interface SortOption {
  value: SortType;
  label: string;
}

type Gender = "all" | "men" | "women";
type ProductType = "all" | "trendy" | "new" | "best";
type SortType = "default" | "priceAsc" | "priceDesc" | "discount" | "name";

const readList = <T,>(key: string): T[] => {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
};

const writeList = (key: string, value: unknown[]): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
};

const CATEGORY_ALIASES: Record<string, string> = {
  mensring: "ringsmen",
  importedchain: "chainbig05",
  chainonegram: "chainbig05",
  chainmicropolish: "chainbig05",
};

const TYPE_FILTERS: TypeFilter[] = [
  { value: "all", label: "All Products" },
  { value: "trendy", label: "Trendy" },
  { value: "new", label: "New Arrival" },
  { value: "best", label: "Best Selling" },
];

const TYPE_MATCH: Record<Exclude<ProductType, "all">, string[]> = {
  trendy: ["trendy"],
  new: ["new", "newarrival"],
  best: ["best", "bestselling"],
};

const SORTS: SortOption[] = [
  { value: "default", label: "Default" },
  { value: "priceAsc", label: "Price: Low to High" },
  { value: "priceDesc", label: "Price: High to Low" },
  { value: "discount", label: "Discount: High to Low" },
  { value: "name", label: "Name: A to Z" },
];

function ProductPage() {
  const [params, setParams] = useSearchParams();

  const category = params.get("category") || "";
  const search = params.get("search") || "";

  const [gender, setGender] = useState<Gender>("all");
  const [type, setType] = useState<ProductType>("all");
  const [sort, setSort] = useState<SortType>("default");

  const [wishlist, setWishlist] = useState<string[]>(() =>
    readList<string>("wishlist")
  );

  const [toast, setToast] = useState<string>("");

  const showToast = (msg: string): void => {
    setToast(msg);
    setTimeout(() => setToast(""), 2200);
  };

  const products = useMemo<Product[]>(() => {
    let list = [...allProducts];

    if (gender !== "all") {
      list = list.filter((p) => p.source === gender);
    }

    if (category) {
      const q = CATEGORY_ALIASES[norm(category)] || norm(category);
      list = list.filter((p) => norm(p.category) === q);
    }

    if (search) {
      const q = norm(search);

      list = list.filter(
        (p) => norm(p.name).includes(q) || norm(p.category).includes(q)
      );
    }

    if (type !== "all") {
      const accepted = TYPE_MATCH[type];

      const tagged = allProducts.some((p) =>
        accepted.includes(norm(p.type))
      );

      if (tagged) {
        list = list.filter((p) => accepted.includes(norm(p.type)));
      }
    }

    if (sort === "priceAsc") {
      list.sort((a, b) => a.price - b.price);
    }

    if (sort === "priceDesc") {
      list.sort((a, b) => b.price - a.price);
    }

    if (sort === "discount") {
      list.sort((a, b) => b.discount - a.discount);
    }

    if (sort === "name") {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }

    return list;
  }, [gender, category, search, type, sort]);

  const toggleWishlist = (uid: string): void => {
    const next = wishlist.includes(uid)
      ? wishlist.filter((id) => id !== uid)
      : [...wishlist, uid];

    setWishlist(next);
    writeList("wishlist", next);

    window.dispatchEvent(new Event("wishlist-updated"));

    showToast(
      next.includes(uid) ? "Added to wishlist" : "Removed from wishlist"
    );
  };

  const addToCart = (product: Product): void => {
    if (product.remaining <= 0) return;

    const cart = readList<CartItem>("cart");
    const found = cart.find((i) => i.uid === product.uid);

    if (found) {
      found.qty = Math.min(found.qty + 1, product.remaining);
    } else {
      cart.push({
        uid: product.uid,
        source: product.source,
        id: product.id,
        name: product.name,
        image: product.image,
        price: product.price,
        oldPrice: product.oldPrice,
        qty: 1,
      });
    }

    writeList("cart", cart);
    window.dispatchEvent(new Event("cart-updated"));

    showToast("Added to cart");
  };

  const clearFilters = (): void => {
    setParams({});
    setGender("all");
    setType("all");
    setSort("default");
  };

  const toggleGender = (g: Exclude<Gender, "all">): void => {
    setGender((cur) => (cur === g ? "all" : g));
  };

  return (
    <main className="ppPage">
      <div className="ppInner">
        <div className="ppTop">
          <h1 className="ppTitle">Product</h1>

          <div className="ppControls">
            <div className="ppGender">
              <button
                type="button"
                className={gender === "men" ? "active" : ""}
                onClick={() => toggleGender("men")}
              >
                MEN
              </button>

              <button
                type="button"
                className={gender === "women" ? "active" : ""}
                onClick={() => toggleGender("women")}
              >
                WOMEN
              </button>
            </div>

            <div className="ppSelect">
              <select
                value={type}
                onChange={(e) => setType(e.target.value as ProductType)}
                aria-label="Product type"
              >
                {TYPE_FILTERS.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>

              <i className="bi bi-chevron-down"></i>
            </div>
          </div>
        </div>

        <div className="ppSortRow">
          <label htmlFor="ppSort">SORT BY</label>

          <div className="ppSelect ppSortSelect">
            <select
              id="ppSort"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortType)}
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>

            <i className="bi bi-chevron-down"></i>
          </div>

          <span className="ppCount">{products.length} products</span>
        </div>

        {(category || search) && (
          <div className="ppChips">
            {category && (
              <span className="ppChip">
                Category: {category}

                <button
                  type="button"
                  onClick={() => {
                    const next = new URLSearchParams(params);
                    next.delete("category");
                    setParams(next);
                  }}
                  aria-label="Remove category filter"
                >
                  <i className="bi bi-x"></i>
                </button>
              </span>
            )}

            {search && (
              <span className="ppChip">
                Search: {search}

                <button
                  type="button"
                  onClick={() => {
                    const next = new URLSearchParams(params);
                    next.delete("search");
                    setParams(next);
                  }}
                  aria-label="Remove search filter"
                >
                  <i className="bi bi-x"></i>
                </button>
              </span>
            )}
          </div>
        )}

        {products.length === 0 && (
          <div className="ppEmpty">
            <i className="bi bi-search"></i>
            <h3>No products found</h3>
            <p>Is filter me koi product nahi mila. Filter badal ke dekho.</p>

            <button
              type="button"
              className="ppClearBtn"
              onClick={clearFilters}
            >
              Clear Filters
            </button>
          </div>
        )}

        <div className="ppGrid">
          {products.map((product) => {
            const inStock = product.remaining > 0;
            const liked = wishlist.includes(product.uid);

            return (
              <article className="ppCard" key={product.uid}>
                <div className="ppImgWrap">
                  <Link to={`/product/${product.source}/${product.id}`}>
                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  </Link>

                  <button
                    type="button"
                    className={`ppHeart ${liked ? "liked" : ""}`}
                    onClick={() => toggleWishlist(product.uid)}
                    aria-label="Toggle wishlist"
                  >
                    <i className="bi bi-heart-fill"></i>
                  </button>
                </div>

                <div className="ppBody">
                  <div className="ppRow">
                    <Link
                      to={`/product/${product.source}/${product.id}`}
                      className="ppName"
                    >
                      {product.name}
                    </Link>

                    {inStock && (
                      <span className="ppStock">
                        <span className="ppDot"></span>
                        only {product.remaining} left
                      </span>
                    )}
                  </div>

                  <div className="ppPriceRow">
                    <span className="ppPrice">
                      {formatPrice(product.price)}
                    </span>

                    {product.oldPrice > product.price && (
                      <span className="ppOld">
                        {formatPrice(product.oldPrice)}
                      </span>
                    )}
                  </div>

                  <div className="ppMeta">
                    <span className="ppStars">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <i
                          key={i}
                          className={`bi ${
                            i <= product.rating
                              ? "bi-star-fill"
                              : "bi-star"
                          }`}
                        ></i>
                      ))}

                      <span>({product.reviews})</span>
                    </span>

                    {product.discount > 0 && (
                      <>
                        <span className="ppDivider"></span>
                        <span className="ppOff">
                          {product.discount}% off
                        </span>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    className="ppAddBtn"
                    onClick={() => addToCart(product)}
                    disabled={!inStock}
                  >
                    <i className="bi bi-bag"></i>
                    {inStock ? "ADD TO CART" : "OUT OF STOCK"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <div className={`ppToast ${toast ? "show" : ""}`}>
        {toast}
      </div>
    </main>
  );
}

export default ProductPage;
