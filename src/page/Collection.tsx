import { Link } from "react-router-dom";
import { collections } from "../data/collectionData";
import "../styles/Collection.css";

function Collection() {
  return (
    <main className="collectionPage">
     
      <section className="collectionHero">
        <h1 className="collectionHeroTitle">Collections</h1>
      </section>

      
      <section className="collectionSection">
        <h2 className="collectionHeading">Our Collections</h2>

        <div className="collectionGrid">
          {collections.map((item) => (
            <Link to={item.link} className="collectionCard" key={item.id}>
              <img
                src={item.image}
                alt={item.title}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />

              <div className="collectionContent">
                <h3>{item.title}</h3>
                <span className="collectionBtn">View Collection</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

export default Collection;