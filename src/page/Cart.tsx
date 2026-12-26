import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { allProducts } from "../data/allProducts";
import type { ProductSource } from "../data/allProducts";
import "../styles/Cart.css";

const formatPrice = (n: number): string =>
  `₹${Number(n).toLocaleString("en-IN")}`;

type CouponType = "percent" | "flat";

interface Coupon {
  code: string;
  type: CouponType;
  value: number;
  text: string;
}

interface CouponMessage {
  type: "ok" | "err";
  text: string;
}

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

interface CartDisplayItem extends CartItem {
  maxQty: number;
}

const COUPONS: Coupon[] = [
  {
    code: "SAVE10",
    type: "percent",
    value: 10,
    text: "10% off on your order",
  },
  {
    code: "FLAT100",
    type: "flat",
    value: 100,
    text: "Flat ₹100 off",
  },
];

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
  } catch {
    return;
  }
};

function Cart() {
  const navigate = useNavigate();

  const [cart, setCart] = useState<CartItem[]>(() =>
    readList<CartItem>("cart")
  );

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponMsg, setCouponMsg] = useState<CouponMessage | null>(null);
  const [showCoupons, setShowCoupons] = useState(false);

  const saveCart = (next: CartItem[]): void => {
    setCart(next);
    writeList("cart", next);
    window.dispatchEvent(new Event("cart-updated"));
  };

  const items = useMemo<CartDisplayItem[]>(
    () =>
      cart.map((item) => {
        const product = allProducts.find((p) => p.uid === item.uid);
        const price = product?.price ?? item.price;
        const remaining = product?.remaining ?? 99;

        return {
          ...item,
          source: product?.source ?? item.source,
          id: product?.id ?? item.id,
          name: product?.name ?? item.name,
          image: product?.image ?? item.image,
          price,
          oldPrice: product?.oldPrice ?? item.oldPrice ?? price,
          maxQty: Math.max(remaining, 1),
        };
      }),
    [cart]
  );

  const subtotal = items.reduce(
    (sum, item) => sum + item.oldPrice * item.qty,
    0
  );

  const payable = items.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );

  const productDiscount = subtotal - payable;

  const couponDiscount = appliedCoupon
    ? appliedCoupon.type === "percent"
      ? Math.round((payable * appliedCoupon.value) / 100)
      : Math.min(appliedCoupon.value, payable)
    : 0;

  const total = Math.max(0, payable - couponDiscount);

  const totalItems = items.reduce((sum, item) => sum + item.qty, 0);

  const changeQty = (
    uid: string,
    delta: number,
    maxQty: number
  ): void => {
    saveCart(
      cart.map((item) =>
        item.uid === uid
          ? {
              ...item,
              qty: Math.min(maxQty, Math.max(1, item.qty + delta)),
            }
          : item
      )
    );
  };

  const removeItem = (uid: string): void => {
    saveCart(cart.filter((item) => item.uid !== uid));
  };

  const applyCoupon = (codeFromList?: string): void => {
    const code = (codeFromList ?? couponInput).trim().toUpperCase();

    if (!code) {
      setCouponMsg({
        type: "err",
        text: "Please enter a coupon code",
      });
      return;
    }

    const found = COUPONS.find((coupon) => coupon.code === code);

    if (!found) {
      setAppliedCoupon(null);
      setCouponMsg({
        type: "err",
        text: "Invalid coupon code",
      });
      return;
    }

    setAppliedCoupon(found);
    setCouponInput(found.code);
    setCouponMsg({
      type: "ok",
      text: `${found.code} applied successfully`,
    });
    setShowCoupons(false);
  };

  const removeCoupon = (): void => {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponMsg(null);
  };

  const handleBuyNow = (): void => {
    if (items.length === 0) return;

    const stockError = items.find(
      (item) => item.qty > item.maxQty
    );

    if (stockError) {
      setCouponMsg({
        type: "err",
        text: `Insufficient stock for ${stockError.name}`,
      });
      return;
    }

    navigate("/addressPage", {
      state: {
        couponCode: appliedCoupon?.code ?? null,
        couponDiscount,
        totalAmount: total,
      },
    });
  };

  if (items.length === 0) {
    return (
      <main className="cartPage">
        <div className="cartInner">
          <h1 className="cartTitle">My Cart</h1>

          <div className="cartEmpty">
            <i className="bi bi-bag"></i>
            <h3>Your cart is empty</h3>
            <p>
              Abhi tak kuch add nahi kiya. Pasand ke products yahan jodo.
            </p>
            <Link to="/" className="cartShopBtn">
              Continue Shopping
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="cartPage">
      <div className="cartInner">
        <h1 className="cartTitle">My Cart ({totalItems})</h1>

        <div className="cartLayout">
          <section className="cartList">
            {items.map((item) => (
              <article className="cartItem" key={item.uid}>
                <Link
                  to={`/product/${item.source}/${item.id}`}
                  className="cartImg"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                </Link>

                <div className="cartInfo">
                  <div className="cartTop">
                    <Link
                      to={`/product/${item.source}/${item.id}`}
                      className="cartName"
                    >
                      {item.name}
                    </Link>

                    <button
                      type="button"
                      className="cartRemove"
                      onClick={() => removeItem(item.uid)}
                      aria-label="Remove item"
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </div>

                  <div className="cartBottom">
                    <div className="cartQty">
                      <button
                        type="button"
                        onClick={() =>
                          changeQty(item.uid, -1, item.maxQty)
                        }
                        disabled={item.qty <= 1}
                        aria-label="Decrease quantity"
                      >
                        -
                      </button>

                      <span>{String(item.qty).padStart(2, "0")}</span>

                      <button
                        type="button"
                        onClick={() =>
                          changeQty(item.uid, 1, item.maxQty)
                        }
                        disabled={item.qty >= item.maxQty}
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>

                    <div className="cartPrices">
                      {item.oldPrice > item.price && (
                        <span className="cartOld">
                          {formatPrice(item.oldPrice * item.qty)}
                        </span>
                      )}

                      <span className="cartPrice">
                        {formatPrice(item.price * item.qty)}
                      </span>
                    </div>
                  </div>

                  <p className="cartStock">
                    {item.maxQty > 0
                      ? `${item.maxQty} available in stock`
                      : "Out of stock"}
                  </p>
                </div>
              </article>
            ))}
          </section>

          <aside className="cartSummary">
            <h2>Order Summary</h2>

            <div className="couponHead">
              <span>Apply Coupon</span>

              <button
                type="button"
                className="couponViewAll"
                onClick={() => setShowCoupons((value) => !value)}
              >
                View All
              </button>
            </div>

            <div className="couponRow">
              <input
                type="text"
                placeholder="Enter coupon code"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                onKeyDown={(e) =>
                  e.key === "Enter" && applyCoupon()
                }
              />

              <button type="button" onClick={() => applyCoupon()}>
                APPLY
              </button>
            </div>

            {couponMsg && (
              <p className={`couponMsg ${couponMsg.type}`}>
                {couponMsg.text}
              </p>
            )}

            {showCoupons && (
              <ul className="couponList">
                {COUPONS.map((coupon) => (
                  <li key={coupon.code}>
                    <div>
                      <strong>{coupon.code}</strong>
                      <span>{coupon.text}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => applyCoupon(coupon.code)}
                    >
                      Apply
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="sumRow">
              <span>Subtotal</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>

            <div className="sumRow">
              <span>Shipping</span>
              <strong className="sumGold">Free</strong>
            </div>

            <div className="sumRow sumGold">
              <strong>Discount</strong>
              <strong>-{formatPrice(productDiscount)}</strong>
            </div>

            {appliedCoupon && (
              <div className="sumRow sumGold">
                <strong>
                  Coupon ({appliedCoupon.code}){" "}
                  <button
                    type="button"
                    className="couponRemove"
                    onClick={removeCoupon}
                  >
                    Remove
                  </button>
                </strong>

                <strong>-{formatPrice(couponDiscount)}</strong>
              </div>
            )}

            <div className="sumDivider"></div>

            <div className="sumTotal">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>

            <p className="sumNote">Duties &amp; Taxes Included</p>

            <button
              type="button"
              className="checkoutBtn"
              onClick={handleBuyNow}
              disabled={items.length === 0}
            >
              PROCEED TO PAYMENT
            </button>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default Cart;
