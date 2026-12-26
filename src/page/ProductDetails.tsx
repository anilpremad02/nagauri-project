
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import { getProduct, getRelated } from "../data/allProducts";
import type { Product, ProductSource } from "../data/allProducts";
import "../styles/ProductDetails.css";

const RELATED_PER_PAGE = 4;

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

interface StarsProps {
  rating: number;
}

interface Review {
  text: string;
}

type ProductTab = "description" | "specifications";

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

const Stars = ({ rating }: StarsProps) => (
  <span className="pdStars">
    {[1, 2, 3, 4, 5].map((i) => (
      <i
        key={i}
        className={`bi ${i <= rating ? "bi-star-fill" : "bi-star"}`}
      ></i>
    ))}
  </span>
);

function ProductDetails() {
  const { source, id } = useParams<{
    source: ProductSource;
    id: string;
  }>();

  const navigate = useNavigate();

  const product = useMemo<Product | undefined>(
    () => (source && id ? getProduct(source, id) : undefined),
    [source, id]
  );

  const related = useMemo<Product[]>(
    () => (product ? getRelated(product) : []),
    [product]
  );

  const [activeImg, setActiveImg] = useState<number>(0);
  const [qty, setQty] = useState<number>(1);
  const [tab, setTab] = useState<ProductTab>("description");
  const [page, setPage] = useState<number>(1);
  const [liked, setLiked] = useState<boolean>(false);
  const [toast, setToast] = useState<string>("");

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setActiveImg(0);
    setQty(1);
    setTab("description");
    setPage(1);

    if (product) {
      setLiked(readList<string>("wishlist").includes(product.uid));
    }
  }, [product]);

  const showToast = (msg: string): void => {
    setToast(msg);
    setTimeout(() => setToast(""), 2200);
  };

  if (!product) {
    return (
      <main className="pdNotFound">
        <h2>Product not found</h2>
        <p>Ye product available nahi hai ya hata diya gaya hai.</p>
        <Link to="/" className="pdBtn pdBtnFill">
          Go to Home
        </Link>
      </main>
    );
  }

  const inStock = product.remaining > 0;
  const maxQty = Math.max(product.remaining, 1);

  const totalPages = Math.ceil(related.length / RELATED_PER_PAGE);

  const relatedPage = related.slice(
    (page - 1) * RELATED_PER_PAGE,
    page * RELATED_PER_PAGE
  );

  const addToCart = (): void => {
    const cart = readList<CartItem>("cart");
    const found = cart.find((i) => i.uid === product.uid);

    if (found) {
      found.qty = Math.min(found.qty + qty, maxQty);
    } else {
      cart.push({
        uid: product.uid,
        source: product.source,
        id: product.id,
        name: product.name,
        image: product.image,
        price: product.price,
        oldPrice: product.oldPrice,
        qty,
      });
    }

    writeList("cart", cart);
    window.dispatchEvent(new Event("cart-updated"));
  };

  const handleAddToCart = (): void => {
    if (!inStock) return;

    addToCart();
    showToast("Added to cart");
  };

  const handleBuyNow = (): void => {
    if (!inStock) return;

    addToCart();
    navigate("/cart");
  };

  const toggleWishlist = (): void => {
    const list = readList<string>("wishlist");

    const next = liked
      ? list.filter((uid) => uid !== product.uid)
      : [...list, product.uid];

    writeList("wishlist", next);
    window.dispatchEvent(new Event("wishlist-updated"));

    setLiked(!liked);

    showToast(
      liked ? "Removed from wishlist" : "Added to wishlist"
    );
  };

  const handleShare = async (): Promise<void> => {
    const url = window.location.href;

    try {
      if (navigator.share) {
        await navigator.share({
          title: product.name,
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        showToast("Link copied");
      }
    } catch {}
  };

  const reviewsList: Review[] = [];

  return (
    <main className="pdPage">
      <section className="pdTop">
        <div className="pdGallery">
          <div className="pdMainImg">
            <img
              src={product.images[activeImg]}
              alt={product.name}
            />
          </div>

          <div className="pdThumbs">
            {product.images.map((img, i) => (
              <button
                type="button"
                key={img + i}
                className={`pdThumb ${i === activeImg ? "active" : ""}`}
                onClick={() => setActiveImg(i)}
                aria-label={`View image ${i + 1}`}
              >
                <img src={img} alt={`${product.name} ${i + 1}`} />
              </button>
            ))}
          </div>
        </div>

        <div className="pdInfo">
          <div className="pdTitleRow">
            <div>
              <p className="pdCategory">{product.category}</p>
              <h1 className="pdName">{product.name}</h1>
            </div>

            <div className="pdIconBtns">
              <button
                type="button"
                className="pdIconBtn"
                onClick={handleShare}
                aria-label="Share"
              >
                <i className="bi bi-share-fill"></i>
              </button>

              <button
                type="button"
                className={`pdIconBtn ${liked ? "liked" : ""}`}
                onClick={toggleWishlist}
                aria-label="Wishlist"
              >
                <i
                  className={`bi ${
                    liked ? "bi-heart-fill" : "bi-heart-fill muted"
                  }`}
                ></i>
              </button>
            </div>
          </div>

          {inStock && product.remaining <= 10 && (
            <div className="pdHurry">
              <span className="pdDot"></span>
              Hurry up, only {product.remaining} item
              {product.remaining > 1 ? "s" : ""} left!
            </div>
          )}

          <div className="pdRatingRow">
            <Stars rating={product.rating} />

            <span className="pdReviewsCount">
              ({product.reviews} Reviews)
            </span>

            <span className={inStock ? "pdStock in" : "pdStock out"}>
              {inStock ? "IN STOCK" : "OUT OF STOCK"}
            </span>
          </div>

          <div className="pdPriceRow">
            <span className="pdPrice">
              {formatPrice(product.price)}
            </span>

            {product.oldPrice > product.price && (
              <span className="pdOldPrice">
                {formatPrice(product.oldPrice)}
              </span>
            )}

            {product.discount > 0 && (
              <span className="pdOff">
                {product.discount}% OFF
              </span>
            )}
          </div>

          <div className="pdMeta">
            <span>SKU: {product.sku}</span>
            <span>Item Remaining: {product.remaining} units</span>
            <span>Type: {product.type}</span>
          </div>

          <div className="pdTabs">
            <button
              type="button"
              className={tab === "description" ? "active" : ""}
              onClick={() => setTab("description")}
            >
              DESCRIPTION
            </button>

            <button
              type="button"
              className={tab === "specifications" ? "active" : ""}
              onClick={() => setTab("specifications")}
            >
              SPECIFICATIONS
            </button>
          </div>

          <div className="pdTabContent">
            {tab === "description"
              ? product.description || "No description available."
              : product.specifications || "No specifications available."}
          </div>

          <div className="pdQtyRow">
            <span className="pdQtyLabel">QUANTITY</span>

            <div className="pdQty">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                disabled={qty <= 1}
                aria-label="Decrease quantity"
              >
                -
              </button>

              <span>{qty}</span>

              <button
                type="button"
                onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                disabled={qty >= maxQty}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
          </div>

          <div className="pdActions">
            <button
              type="button"
              className="pdBtn pdBtnOutline"
              onClick={handleAddToCart}
              disabled={!inStock}
            >
              ADD TO CART
            </button>

            <button
              type="button"
              className="pdBtn pdBtnFill"
              onClick={handleBuyNow}
              disabled={!inStock}
            >
              BUY NOW
            </button>
          </div>

          <div className="pdNote">
            <i className="bi bi-exclamation-circle"></i>

            <p>
              <strong>Note:</strong> All sales are final. Due to the nature of
              this item, we do not accept returns or process exchanges.
            </p>

            <Link to="/terms" className="pdReadMore">
              Read More
            </Link>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="pdRelated">
          <p className="pdKicker">CURATED FOR YOU</p>
          <h2 className="pdSectionTitle">Related Products</h2>

          <div className="pdRelatedGrid">
            {relatedPage.map((item) => (
              <ProductCard key={item.uid} product={item} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="pdPagination">
              <button
                type="button"
                className="pdPageBtn arrow"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                aria-label="Previous page"
              >
                ‹
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (n) => (
                  <button
                    type="button"
                    key={n}
                    className={`pdPageBtn ${n === page ? "active" : ""}`}
                    onClick={() => setPage(n)}
                  >
                    {n}
                  </button>
                )
              )}

              <button
                type="button"
                className="pdPageBtn arrow"
                onClick={() =>
                  setPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={page === totalPages}
                aria-label="Next page"
              >
                ›
              </button>
            </div>
          )}
        </section>
      )}

      <section className="pdReviews">
        <div className="pdReviewsLeft">
          <h3>Customer Reviews</h3>

          <div className="pdScore">
            <span className="pdScoreNum">{product.rating}</span>

            <div>
              <Stars rating={product.rating} />
              <p>Based on {product.reviews} reviews</p>
            </div>
          </div>

          <div className="pdBars">
            {[5, 4, 3, 2, 1].map((star) => (
              <div className="pdBarRow" key={star}>
                <span className="pdBarLabel">{star}★</span>

                <div className="pdBar">
                  <div
                    className="pdBarFill"
                    style={{ width: "0%" }}
                  ></div>
                </div>

                <span className="pdBarPercent">0%</span>
              </div>
            ))}
          </div>
        </div>

        <div className="pdReviewsRight">
          {reviewsList.length === 0 ? (
            <p className="pdNoReviews">No reviews yet.</p>
          ) : (
            reviewsList.map((r, i) => <div key={i}>{r.text}</div>)
          )}
        </div>
      </section>

      <div className={`pdToast ${toast ? "show" : ""}`}>
        {toast}
      </div>
    </main>
  );
}

export default ProductDetails;
