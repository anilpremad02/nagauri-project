
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import womenProducts from "../data/WomenData.json";
import { allProducts } from "../data/allProducts";
import type { ProductSource } from "../data/allProducts";
import "./../styles/WomenSection.css";

const SOURCE = "women" as const;
const PRODUCTS_PER_PAGE = 12;
const LOW_STOCK_LIMIT = 10;

type SortOption = "default" | "low-high" | "high-low" | "discount";

interface WomenProduct {
  id: number;
  name: string;
  image?: string[];
  price: number;
  oldprice: number;
  discount: number;
  rating?: number;
  reviews?: number;
  remaining?: number;
}

interface StoredItem {
  uid: string;
  source: ProductSource;
  id: number;
  name: string;
  image: string;
  price: number;
  oldPrice: number;
}

interface CartItem extends StoredItem {
  qty: number;
}

interface StarsProps {
  rating?: number;
}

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
    window.dispatchEvent(new Event(`${key}-updated`));
  } catch {}
};

const getImagePath = (path: string = ""): string =>
  path.replace("./../assets/", "/assets/");

const getUid = (product: WomenProduct): string =>
  `${SOURCE}-${product.id}`;

const formatPrice = (n: number): string =>
  `₹${Number(n).toLocaleString("en-IN")}`;

const remainingMap = new Map<string, number>(
  allProducts.map(
    (p): [string, number] => [
      p.uid ?? `${p.source}-${p.id}`,
      p.remaining,
    ]
  )
);

const getRemaining = (product: WomenProduct): number | undefined =>
  product.remaining ?? remainingMap.get(getUid(product));

const toStoredItem = (product: WomenProduct): StoredItem => ({
  uid: getUid(product),
  source: SOURCE,
  id: product.id,
  name: product.name,
  image: getImagePath(product.image?.[0]),
  price: product.price,
  oldPrice: product.oldprice ?? product.price,
});

const Stars = ({ rating = 0 }: StarsProps) => (
  <span className="women-stars" aria-label={`${rating} out of 5`}>
    {[1, 2, 3, 4, 5].map((n) => (
      <i
        key={n}
        className={`bi ${n <= Math.round(rating) ? "bi-star-fill" : "bi-star"}`}
      ></i>
    ))}
  </span>
);

const WomenSection = () => {
  const [sortBy, setSortBy] = useState<SortOption>("default");
  const [currentPage, setCurrentPage] = useState<number>(1);

  const [wishlist, setWishlist] = useState<string[]>(() =>
    readList<string>("wishlist")
  );

  const [justAdded, setJustAdded] = useState<string | null>(null);

  useEffect(() => {
    const syncWishlist = () => {
      setWishlist(readList<string>("wishlist"));
    };

    window.addEventListener("storage", syncWishlist);
    window.addEventListener("wishlist-updated", syncWishlist);

    return () => {
      window.removeEventListener("storage", syncWishlist);
      window.removeEventListener("wishlist-updated", syncWishlist);
    };
  }, []);

  useEffect(() => {
    if (!justAdded) return;

    const t = setTimeout(() => setJustAdded(null), 1500);

    return () => clearTimeout(t);
  }, [justAdded]);

  const sortedProducts = [...(womenProducts as WomenProduct[])].sort(
    (a, b) => {
      if (sortBy === "low-high") return a.price - b.price;
      if (sortBy === "high-low") return b.price - a.price;
      if (sortBy === "discount") return b.discount - a.discount;
      return 0;
    }
  );

  const totalPages = Math.max(
    1,
    Math.ceil(sortedProducts.length / PRODUCTS_PER_PAGE)
  );

  const indexOfLast = currentPage * PRODUCTS_PER_PAGE;
  const indexOfFirst = indexOfLast - PRODUCTS_PER_PAGE;

  const currentProducts = sortedProducts.slice(
    indexOfFirst,
    indexOfLast
  );

  const changePage = (page: number): void => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const addToCart = (product: WomenProduct): void => {
    const uid = getUid(product);
    const remaining = getRemaining(product);

    if (remaining !== undefined && remaining <= 0) return;

    const latest = readList<CartItem>("cart");
    const existing = latest.find((c) => c.uid === uid);
    const maxQty = remaining ?? 99;

    if (existing && existing.qty >= maxQty) return;

    const next: CartItem[] = existing
      ? latest.map((c) =>
          c.uid === uid
            ? { ...c, qty: Math.min(c.qty + 1, maxQty) }
            : c
        )
      : [...latest, { ...toStoredItem(product), qty: 1 }];

    writeList("cart", next);
    setJustAdded(uid);
  };

  const isWishlisted = (product: WomenProduct): boolean =>
    wishlist.includes(getUid(product));

  const toggleWishlist = (product: WomenProduct): void => {
    const uid = getUid(product);
    const latest = readList<string>("wishlist");

    const next = latest.includes(uid)
      ? latest.filter((id) => id !== uid)
      : [...latest, uid];

    setWishlist(next);
    writeList("wishlist", next);
  };

  return (
    <div className="women-section">
      <section className="women-hero">
        <div className="women-hero-content">
          <span className="women-badge">WOMEN'S JEWELLERY</span>

          <h1>
            The High Jewelry
            <br />
            Collection
          </h1>

          <p>
            Experience the epitome of elegance with our high jewelry
            collection, where each piece is a masterpiece of craftsmanship and
            timeless beauty.
          </p>
        </div>
      </section>

      <section className="women-products-section">
        <div className="women-sort-bar">
          <span>SORT BY</span>

          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as SortOption);
              setCurrentPage(1);
            }}
          >
            <option value="default">Default</option>
            <option value="low-high">Price: Low to High</option>
            <option value="high-low">Price: High to Low</option>
            <option value="discount">Discount</option>
          </select>
        </div>

        <div className="women-product-grid">
          {currentProducts.map((product) => {
            const uid = getUid(product);
            const wished = isWishlisted(product);
            const remaining = getRemaining(product);
            const outOfStock = remaining !== undefined && remaining <= 0;

            const lowStock =
              remaining !== undefined &&
              remaining > 0 &&
              remaining <= LOW_STOCK_LIMIT;

            return (
              <article className="women-product-card" key={uid}>
                <div className="women-product-image">
                  <Link to={`/product/${SOURCE}/${product.id}`}>
                    <img
                      src={getImagePath(product.image?.[0])}
                      alt={product.name}
                      loading="lazy"
                    />
                  </Link>

                  <button
                    type="button"
                    className={`women-wishlist ${wished ? "active" : ""}`}
                    onClick={() => toggleWishlist(product)}
                    aria-label={
                      wished ? "Remove from wishlist" : "Add to wishlist"
                    }
                    aria-pressed={wished}
                  >
                    <i
                      className={`bi ${
                        wished ? "bi-heart-fill" : "bi-heart"
                      }`}
                    ></i>
                  </button>
                </div>

                <div className="women-product-details">
                  <div className="women-title-row">
                    <Link
                      to={`/product/${SOURCE}/${product.id}`}
                      className="women-name"
                    >
                      {product.name}
                    </Link>

                    {lowStock && (
                      <span className="women-stock-badge">
                        only {remaining} left
                      </span>
                    )}

                    {outOfStock && (
                      <span className="women-stock-badge out">
                        sold out
                      </span>
                    )}
                  </div>

                  <div className="women-price">
                    <span className="women-current-price">
                      {formatPrice(product.price)}
                    </span>

                    {product.oldprice > product.price && (
                      <span className="women-old-price">
                        {formatPrice(product.oldprice)}
                      </span>
                    )}
                  </div>

                  <div className="women-meta">
                    <span className="women-rating">
                      <Stars rating={product.rating ?? 0} />
                      <span className="women-reviews">
                        ({product.reviews ?? 0})
                      </span>
                    </span>

                    {product.discount > 0 && (
                      <>
                        <span className="women-divider"></span>
                        <span className="women-off">
                          {product.discount}% off
                        </span>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    className={`women-add-cart ${
                      justAdded === uid ? "added" : ""
                    }`}
                    onClick={() => addToCart(product)}
                    disabled={outOfStock}
                  >
                    <i
                      className={`bi ${
                        justAdded === uid ? "bi-check2" : "bi-bag"
                      }`}
                    ></i>

                    {outOfStock
                      ? "OUT OF STOCK"
                      : justAdded === uid
                      ? "ADDED"
                      : "ADD TO CART"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        <div className="women-pagination">
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => changePage(currentPage - 1)}
            aria-label="Previous page"
          >
            ‹
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              type="button"
              key={page}
              className={currentPage === page ? "active" : ""}
              onClick={() => changePage(page)}
            >
              {page}
            </button>
          ))}

          <button
            type="button"
            disabled={currentPage === totalPages}
            onClick={() => changePage(currentPage + 1)}
            aria-label="Next page"
          >
            ›
          </button>
        </div>
      </section>
    </div>
  );
};

export default WomenSection;
