

import "./../styles/Premium.css";

function Premium() {
  return (
    <section className="premium">

      <div className="premiumHeader">

        <h2>Premium Collections</h2>

        <a href="/products" className="viewAll">
          View All
        </a>

      </div>

      <div className="premiumContainer">

        

        <div className="premiumCard">

          <img
            src="/bannerImage1.webp"
            alt="Nagauri Sringar Men's Ring Collection"
          />

          <div className="premiumContent">

            <h3>
              Nagauri Sringar Men's Ring Collection
            </h3>

            <a href="/products" className="premiumBtn">
              Order Now
            </a>

          </div>

        </div>


      

        <div className="premiumCard">

          <img
            src="/chain.webp"
            alt="Imported Chain"
          />

          <div className="premiumContent">

            <h3>Imported Chain</h3>

            <a href="/products" className="premiumBtn">
              Order Now
            </a>

          </div>

        </div>

      </div>

    </section>
  );
}

export default Premium;
