
import "../styles/Footer.css";
function Footer() {
  const categories = [
    "Aad",
    "Aesthetic Jewellery",
    "Bajuband",
    "Bracelet Micro Polish",
    "Bracelet One Gram",
    "Chain Micro Polish",
  ];

  const quickLinks = [
    "Home",
    "Get Our Franchise",
    "About Us",
    "Contact Us",
    "Become an Affiliate",
  ];

  return (
    <footer className="site-footer">
      <div className="topfooter">
        <div className="footer-container">

          
          <div className="footer-column">
            <h4>Category</h4>
            <ul className="footer-list">
              {categories.map((item) => (
                <li key={item}>
                  <a href="#">{item}</a>
                </li>
              ))}
            </ul>
          </div>

          
          <div className="footer-column">
            <h4>Quick Links</h4>
            <ul className="footer-list">
              {quickLinks.map((item) => (
                <li key={item}>
                  <a href="#">{item}</a>
                </li>
              ))}
            </ul>
          </div>

      
          <div className="footer-column social-column">
            <h4>Follow Us</h4>

            <div className="social-icons">
              <a href="#" aria-label="WhatsApp">
                <i className="bi bi-whatsapp"></i>
              </a>

              <a href="#" aria-label="Instagram">
                <i className="bi bi-instagram"></i>
              </a>

              <a href="#" aria-label="Facebook">
                <i className="bi bi-facebook"></i>
              </a>

              <a href="mailto:info@nagaurisringar.com"
                aria-label="Email">
                <i className="bi bi-envelope-fill"></i>
              </a>
            </div>

            <img
              src="./newlogo.png"
              alt="Nagauri Sringar"
              className="footer-logo"
            />
          </div>

        </div>
      </div>

      
      <div className="footer-bottom">
        <p>
          2026
          <i className="bi bi-c-circle"></i>{" "}
          NAGAURI SRINGAR. All rights reserved.
          NAGAURI SRINGAR PRIVATE LIMITED.
        </p>

        <div className="footer-legal">
          <a href="#">Terms & Conditions</a>
          <span>|</span>
          <a href="#">Privacy Policy</a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
