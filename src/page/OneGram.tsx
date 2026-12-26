import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import oneGramProducts from "../data/oneGram.json";
import { allProducts } from "../data/allProducts";
import { useAuthStore } from "../store/authstore";
import "./../styles/OneGram.css";

const SOURCE = "oneGram" as const;
const PRODUCTS_PER_PAGE = 12;
const LOW_STOCK_LIMIT = 10;

type SortOption = "default" | "low-high" | "high-low" | "discount";

interface OneGramProduct {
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
  source: typeof SOURCE;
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

const getUid = (product: OneGramProduct): string =>
  `${SOURCE}-${product.id}`;

const formatPrice = (n: number): string =>
  `₹${Number(n).toLocaleString("en-IN")}`;

const stockKey = (key: string): string =>
  String(key).toLowerCase().replace(/[^a-z0-9]/g, "");

const remainingMap = new Map<string, number>(
  allProducts.map((p): [string, number] => [
    stockKey(p.uid ?? `${p.source}-${p.id}`),
    p.remaining,
  ])
);

const getRemaining = (
  product: OneGramProduct
): number | undefined =>
  product.remaining ?? remainingMap.get(stockKey(getUid(product)));

const toStoredItem = (product: OneGramProduct): StoredItem => ({
  uid: getUid(product),
  source: SOURCE,
  id: product.id,
  name: product.name,
  image: getImagePath(product.image?.[0]),
  price: product.price,
  oldPrice: product.oldprice ?? product.price,
});

const Stars = ({ rating = 0 }: StarsProps) => (
  <span className="oneGram-stars" aria-label={`${rating} out of 5`}>
    {[1, 2, 3, 4, 5].map((n) => (
      <i
        key={n}
        className={`bi ${n <= Math.round(rating) ? "bi-star-fill" : "bi-star"}`}
      ></i>
    ))}
  </span>
);

const OneGram = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  const [sortBy, setSortBy] = useState<SortOption>("default");
  const [currentPage, setCurrentPage] = useState<number>(1);

  const [wishlist, setWishlist] = useState<StoredItem[]>(() =>
    readList<StoredItem>("wishlist")
  );

  const [cart, setCart] = useState<CartItem[]>(() =>
    readList<CartItem>("cart")
  );

  useEffect(() => {
    const sync = () => {
      setCart(readList<CartItem>("cart"));
      setWishlist(readList<StoredItem>("wishlist"));
    };

    window.addEventListener("storage", sync);
    window.addEventListener("cart-updated", sync);
    window.addEventListener("wishlist-updated", sync);

    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("cart-updated", sync);
      window.removeEventListener("wishlist-updated", sync);
    };
  }, []);

  const requireLogin = (): boolean => {
    if (!isAuthenticated) {
      navigate("/login", {
        state: { from: location },
      });

      return false;
    }

    return true;
  };

  const sortedProducts = [...(oneGramProducts as OneGramProduct[])].sort(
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

  const cartCount = cart.reduce(
    (sum, c) => sum + (c.qty || 0),
    0
  );

  const openProductDetails = (product: OneGramProduct): void => {
    navigate(`/product/${SOURCE}/${product.id}`);
  };

  const isWishlisted = (product: OneGramProduct): boolean =>
    wishlist.some((w) => w.uid === getUid(product));

  const toggleWishlist = (product: OneGramProduct): void => {
    if (!requireLogin()) return;

    const uid = getUid(product);
    const latest = readList<StoredItem>("wishlist");

    const next = latest.some((w) => w.uid === uid)
      ? latest.filter((w) => w.uid !== uid)
      : [...latest, toStoredItem(product)];

    setWishlist(next);
    writeList("wishlist", next);
  };

  return (
    <div className="oneGram-section">
      <section className="oneGram-products-section">
        <div className="oneGram-sort-bar">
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

          <Link to="/cart" className="oneGram-cart-count">
            <i className="bi bi-bag"></i> Cart: {cartCount}
          </Link>
        </div>

        <div className="oneGram-product-grid">
          {currentProducts.map((product) => {
            const uid = getUid(product);
            const wished = isWishlisted(product);
            const remaining = getRemaining(product);
            const outOfStock = remaining === 0;

            const lowStock =
              remaining !== undefined &&
              remaining > 0 &&
              remaining <= LOW_STOCK_LIMIT;

            return (
              <article className="oneGram-product-card" key={uid}>
                <div className="oneGram-product-image">
                  <Link to={`/product/${SOURCE}/${product.id}`}>
                    <img
                      src={getImagePath(product.image?.[0])}
                      alt={product.name}
                      loading="lazy"
                    />
                  </Link>

                  <button
                    type="button"
                    className={`oneGram-wishlist ${wished ? "active" : ""}`}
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

                <div className="oneGram-product-details">
                  <div className="oneGram-title-row">
                    <Link
                      to={`/product/${SOURCE}/${product.id}`}
                      className="oneGram-name"
                    >
                      {product.name}
                    </Link>

                    {lowStock && (
                      <span className="oneGram-stock-badge">
                        only {remaining} left
                      </span>
                    )}

                    {outOfStock && (
                      <span className="oneGram-stock-badge out">
                        sold out
                      </span>
                    )}
                  </div>

                  <div className="oneGram-price">
                    <span className="oneGram-current-price">
                      {formatPrice(product.price)}
                    </span>

                    {product.oldprice > product.price && (
                      <span className="oneGram-old-price">
                        {formatPrice(product.oldprice)}
                      </span>
                    )}
                  </div>

                  <div className="oneGram-meta">
                    <span className="oneGram-rating">
                      <Stars rating={product.rating ?? 0} />
                      <span className="oneGram-reviews">
                        ({product.reviews ?? 0})
                      </span>
                    </span>

                    {product.discount > 0 && (
                      <>
                        <span className="oneGram-divider"></span>
                        <span className="oneGram-off">
                          {product.discount}% off
                        </span>
                      </>
                    )}
                  </div>

                  <span className="bag">Move to Bag</span>

                  <button
                    type="button"
                    className="oneGram-add-cart"
                    onClick={() => openProductDetails(product)}
                    disabled={outOfStock}
                  >
                    <i className="bi bi-bag"></i>
                    {outOfStock ? "OUT OF STOCK" : "ADD TO CART"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        <div className="oneGram-pagination">
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => changePage(currentPage - 1)}
            aria-label="Previous page"
          >
            ‹
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map(
            (page) => (
              <button
                type="button"
                key={page}
                className={currentPage === page ? "active" : ""}
                onClick={() => changePage(page)}
              >
                {page}
              </button>
            )
          )}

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

export default OneGram;