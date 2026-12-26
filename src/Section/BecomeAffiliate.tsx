
import "./../styles/BecomeAffiliate.css";

function BecomeAffiliate() {
  return (
    <section className="affiliate">
      <div className="affiliateBanner">
        <img
          src="/becomeanaffiliate.png"
          alt="Become an Affiliate"
          className="affiliateImage"
        />

        <div className="affiliateOverlay">
          <button className="affiliateBtn">
            Explore More
          </button>
        </div>
      </div>
    </section>
  );
}

export default BecomeAffiliate;
