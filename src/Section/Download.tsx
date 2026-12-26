
import "./../styles/Download.css";

function Download() {
  return (
    <section className="download">
      <div className="downloadContainer">
        <div className="downloadContent">
          <h2>Download Nagauri Sringar</h2>

          <p>
            Browse premium gold jewellery collections and shop anytime,
            anywhere.
          </p>

          <div className="downloadButtons">
            <a href="#" className="appStore">
              <img
                src="https://developer.apple.com/assets/elements/badges/download-on-the-app-store.svg"
                alt="App Store"
              />
            </a>

            <a href="#" className="googlePlay">
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg"
                alt="Google Play"
              />
            </a>
          </div>
        </div>

        <div className="downloadImageBox">
          <img
            src="./mobile.png"
            alt="Nagauri Sringar Mobile App"
            className="downloadImage"
          />
        </div>
      </div>
    </section>
  );
}

export default Download;
