import { Link } from "react-router-dom";
import "../styles/AllCategories.css";
import { categories } from "../data/categoryData";

function AllCategories() {
  return (
    <section className="allCategories">
      <h1 className="allCategoriesTitle">All Categories</h1>

      <div className="allCategoriesGrid">
        {categories.map((category) => (
          <Link
            key={category.id}
            to={`/productPage?category=${encodeURIComponent(category.name)}`}
            className="allCategoryCard"
          >
            {category.image ? (
              <img
                src={category.image}
                alt={category.name}
                className="allCategoryImage"
              />
            ) : (
              <div className="allCategoryImage allCategoryPlaceholder">
                <img src="/logo.png" alt="" />
              </div>
            )}
            <h3 className="allCategoryName">{category.name}</h3>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default AllCategories;