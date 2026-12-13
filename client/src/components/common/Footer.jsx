
import { Link } from "react-router-dom";

function Footer() {

  return (
    <footer className="footer">

      <div className="footer-main">

        <div className="footer-brand">
          <h2>WEARHUB.</h2>
          <p>
            Redefining everyday fashion with timeless
            designs, quality and elegance.
          </p>
        </div>

        <div className="footer-column">
          <h4>EXPLORE</h4>
          <Link to="/">Home</Link>
          <Link to="/shop">Shop All</Link>
          <Link to="/shop?category=Women">Women</Link>
          <Link to="/shop?category=Men">Men</Link>
          <Link to="/shop?category=Kids">Kids</Link>
        </div>

        <div className="footer-column">
          <h4>HELP & SUPPORT</h4>
          <Link to="/contact">Contact Us</Link>
          <Link to="/orders">My Orders</Link>
          <Link to="/about">About Us</Link>
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/returns">Return Policy</Link>
        </div>

        <div className="footer-column footer-contact">
          <h4>GET IN TOUCH</h4>

          <p>
            <strong>Address:</strong>
            <br />
            Girls College Road, Sahiwal,
            Punjab, Pakistan.
          </p>

          <p>
            <strong>Email:</strong>
            <br />
            info@wearhubfashion.com
          </p>

          <p>
            <strong>Phone:</strong>
            <br />
            +92 XXX XXXXXXX
          </p>
        </div>

      </div>

      <div className="newsletter">
        <div>
          <h3>JOIN THE WEARHUB COMMUNITY</h3>
          <p>Be the first to discover our latest collections.</p>
        </div>

        <form onSubmit={(e) => {
          e.preventDefault();
          alert("Thank you for subscribing!");
        }}>
          <input
            type="email"
            placeholder="Enter your email address"
            required
          />
          <button type="submit">SUBSCRIBE →</button>
        </form>
      </div>

      <div className="footer-bottom">
        <p>© 2026 WearHub Fashion. All Rights Reserved.</p>
        <p>Designed with elegance.</p>
      </div>

    </footer>
  );
}

export default Footer;
