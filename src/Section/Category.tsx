
import { Link } from "react-router-dom";
import { categories } from "../data/categoryData";
import "./../styles/Category.css";
import { useRef, useState } from "react";



const popularCategories = categories.slice(0, 5);

function Category() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeDot, setActiveDot] = useState<number>(0);

  
  const handleScroll = (): void => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    if (max <= 0) return;
    setActiveDot(el.scrollLeft / max >= 0.5 ? 1 : 0);
  };


  const goTo = (index: number): void => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollTo({
      left: index === 0 ? 0 : el.scrollWidth,
      behavior: "smooth",
    });
  };

  return (
    <section className="category">
      <h2 className="categoryTitle">Popular Categories</h2>

      
      <div className="categoryWrapper" ref={trackRef} onScroll={handleScroll}>
        {popularCategories.map((category) => (
          <div className="categoryItem" key={category.id}>
            <div className="categoryCard">
              <img
                src={category.image}
                alt={category.name}
                className="categoryImage"
              />
              <h3 className="categoryName">{category.name}</h3>
            </div>
          </div>
        ))}

        
        <div className="categoryItem">
          <Link to="/categories" className="exploreCard">
            <div className="exploreBox">
              <span className="exploreText">View All →</span>
            </div>
            <h3 className="categoryName exploreName">Explore More</h3>
          </Link>
        </div>
      </div>

      
      <div className="categoryDots">
        {[0, 1].map((i) => (
          <button
            key={i}
            type="button"
            aria-label={`Show page ${i + 1}`}
            className={`categoryDot ${activeDot === i ? "active" : ""}`}
            onClick={() => goTo(i)}
          />
        ))}
      </div>
    </section>
  );
}

export default Category;