
import ProductCard from "../components/ProductCard";
import { trendyProducts } from "../data/homeProducts";
import "../styles/HomeProducts.css"

function Trendy() {
  return (
    <section className="homeProducts">
      <div className="homeProductsInner">
        <div className="homeProductsHeader">
          <h2 className="homeProductsTitle">Trendy Jewellery</h2>
        </div>

        <div className="homeProductsGrid">
          {trendyProducts.map((product) => (
            <ProductCard key={product.uid} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default Trendy;