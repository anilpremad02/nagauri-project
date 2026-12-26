
import "./../styles/Get.css";

function Get() {
  return (
    <section className="getFranchise">
      <div className="getBanner">
        <img
          src="/get-our-franchise.png"
          alt="Get Our Franchise"
          className="getImage"
        />

        <div className="getOverlay">
          <a href="/franchise" className="getBtn">
            Explore More
          </a>
        </div>
      </div>
    </section>
  );
}

export default Get;
