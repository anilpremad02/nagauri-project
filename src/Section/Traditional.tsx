import { Link } from "react-router-dom";
import "../styles/Traditional.css";

const Traditional: React.FC = () => {
  return (
    <section className="traditional">
      <div className="traditionBanner">
        <img
          src="/traditional.png"
          alt="Traditional Collection"
          className="traditionImage"
        />

        <div className="tradOverlay">
          <h3>
            <span className="tradTitle">TRADITIONAL</span>
            <span className="tradSub">JEWELLERY DESIGN</span>
          </h3>

          <Link to="/collection" className="traditionalBtn">
            Order Now
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Traditional;