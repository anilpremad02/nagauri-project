
import { Link } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import { homeProducts } from "../data/homeProducts";
import "../styles/HomeProducts.css";

function Products() {
  return (
    <section className="homeProducts">
      <div className="homeProductsInner">
        <div className="homeProductsHeader">
          <h2 className="homeProductsTitle">Products</h2>

          <Link to="/productPage" className="homeProductsViewAll">
            View All
          </Link>
        </div>

        <div className="homeProductsGrid">
          {homeProducts.map((product) => (
            <ProductCard key={product.uid} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default Products;