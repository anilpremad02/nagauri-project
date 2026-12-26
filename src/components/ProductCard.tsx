import { Link } from "react-router-dom";
import "../styles/ProductCard.css";

import type {Product} from "../data/allProducts"


const formatPrice = (n: number): string => {
  return `₹${Number(n).toLocaleString("en-IN")}`;
};


interface ProductCardProps {
  product: Product;
}

function ProductCard({ product }: ProductCardProps) {
  const {
    source,
    id,
    name,
    image,
    price,
    oldPrice,
    discount,
    rating,
    reviews,
    remaining,
  } = product;

  return (
    <Link to={`/product/${source}/${id}`} className="productCard">
      <div className="productImgWrap">
        <img
          src={image}
          alt={name}
          loading="lazy"
          onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
            e.currentTarget.style.display = "none";
          }}
        />
      </div>

      <div className="productInfo">
        <div className="productRow">
          <h3 className="productName">{name}</h3>

          {remaining > 0 && (
            <span className="stockBadge">
              <span className="stockDot"></span>
              only {remaining} left
            </span>
          )}
        </div>

        <div className="productPrice">
          <span className="priceNow">{formatPrice(price)}</span>

          {oldPrice > price && (
            <span className="priceOld">{formatPrice(oldPrice)}</span>
          )}
        </div>

        <div className="productMeta">
          <span className="stars">
            {[1, 2, 3, 4, 5].map((i) => (
              <i
                key={i}
                className={`bi ${i <= rating ? "bi-star-fill" : "bi-star"}`}
              ></i>
            ))}

            <span className="reviewCount">({reviews})</span>
          </span>

          {discount > 0 && (
            <>
              <span className="metaDivider"></span>
              <span className="discountText">{discount}% off</span>
            </>
          )}
        </div>
      </div>
    </Link>
  );
}

export default ProductCard;