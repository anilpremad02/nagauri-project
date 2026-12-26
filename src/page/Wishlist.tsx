
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { allProducts } from "../data/allProducts";
import type { Product, ProductSource } from "../data/allProducts";
import "../styles/Wishlist.css";

const formatPrice = (n: number): string =>
  `₹${Number(n).toLocaleString("en-IN")}`;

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

function Wishlist() {
  const [uids, setUids] = useState<string[]>(() =>
    readList<string>("wishlist")
  );

  const [toast, setToast] = useState<string>("");

  const products = useMemo<Product[]>(
    () =>
      uids
        .map((uid) => allProducts.find((p) => p.uid === uid))
        .filter((product): product is Product => product !== undefined),
    [uids]
  );

  const showToast = (msg: string): void => {
    setToast(msg);
    setTimeout(() => setToast(""), 2200);
  };

  const removeFromWishlist = (uid: string): void => {
    const next = uids.filter((id) => id !== uid);

    writeList("wishlist", next);
    setUids(next);

    window.dispatchEvent(new Event("wishlist-updated"));
  };

  const moveToBag = (product: Product): void => {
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

    removeFromWishlist(product.uid);
    showToast("Moved to bag");
  };

  return (
    <main className="wlPage">
      <div className="wlInner">
        <h1 className="wlTitle">Wishlist</h1>

        {products.length === 0 && (
          <div className="wlEmpty">
            <i className="bi bi-heart"></i>
            <h3>Your wishlist is empty</h3>
            <p>
              Jo products pasand aayein unpar ♥ dabake yahan save karo.
            </p>

            <Link to="/" className="wlShopBtn">
              Continue Shopping
            </Link>
          </div>
        )}

        {products.length > 0 && (
          <div className="wlGrid">
            {products.map((product) => {
              const inStock = product.remaining > 0;

              return (
                <article className="wlCard" key={product.uid}>
                  <div className="wlImgWrap">
                    <Link
                      to={`/product/${product.source}/${product.id}`}
                    >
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
                      className="wlHeart"
                      onClick={() => removeFromWishlist(product.uid)}
                      aria-label="Remove from wishlist"
                    >
                      <i className="bi bi-heart-fill"></i>
                    </button>
                  </div>

                  <div className="wlBody">
                    <div className="wlRow">
                      <Link
                        to={`/product/${product.source}/${product.id}`}
                        className="wlName"
                      >
                        {product.name}
                      </Link>

                      {inStock && (
                        <span className="wlStock">
                          <span className="wlDot"></span>
                          only {product.remaining} left
                        </span>
                      )}
                    </div>

                    <div className="wlPriceRow">
                      <span className="wlPrice">
                        {formatPrice(product.price)}
                      </span>

                      {product.oldPrice > product.price && (
                        <span className="wlOld">
                          {formatPrice(product.oldPrice)}
                        </span>
                      )}
                    </div>

                    <div className="wlMeta">
                      <span className="wlStars">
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
                          <span className="wlDivider"></span>
                          <span className="wlOff">
                            {product.discount}% off
                          </span>
                        </>
                      )}
                    </div>

                    <p className="wlMove">Move to Bag</p>

                    <button
                      type="button"
                      className="wlAddBtn"
                      onClick={() => moveToBag(product)}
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
        )}
      </div>

      <div className={`wlToast ${toast ? "show" : ""}`}>
        {toast}
      </div>
    </main>
  );
}

export default Wishlist;
