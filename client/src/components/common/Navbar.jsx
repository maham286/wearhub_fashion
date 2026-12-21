import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import logo from "../../assets/logo.png";

function Navbar({ onMenuClick }) {
  const { user, isAdmin } = useAuth();
  const { totals } = useCart();
  const { ids: wishIds } = useWishlist();
  return (
    <header className="navbar">

      <div className="nav-left">

        {/* Left Side Logo */}
        <Link to="/" className="brand-logo">
          <img src={logo} alt="WearHub Fashion" />
        </Link>

        {/* Menu Button */}
        <button
          className="menu-btn"
          onClick={onMenuClick}
          aria-label="Open menu"
        >
          ☰
        </button>

        <span className="menu-text" onClick={onMenuClick}>
          MENU
        </span>

      </div>

      <div className="nav-right">

        <Link to="/shop" className="nav-icon">
          <span>⌕</span>
          <small>SEARCH</small>
        </Link>

        <Link
          to={user ? (isAdmin ? "/admin" : "/account") : "/login"}
          className="nav-icon"
        >
          <span>♙</span>
          <small>{user ? user.name.split(" ")[0].toUpperCase().slice(0, 9) : "ACCOUNT"}</small>
        </Link>

        <Link to="/studio" className="nav-icon nav-studio">
          <span>✧</span>
          <small>STUDIO</small>
        </Link>

        <Link to="/wishlist" className="nav-icon nav-bag" aria-label="Wishlist">
          <span>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.8a4.3 4.3 0 0 1 7.5 2.7c0 5.4-7.5 10-7.5 10z" /></svg>
          </span>
          {wishIds.length > 0 && <b className="bag-count">{wishIds.length}</b>}
          <small>SAVED</small>
        </Link>

        <Link to="/cart" className="nav-icon nav-bag">
          <span>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 7h12l1 13H5L6 7z" />
              <path d="M9 7V6a3 3 0 0 1 6 0v1" />
            </svg>
          </span>
          {totals.count > 0 && <b className="bag-count">{totals.count}</b>}
          <small>BAG</small>
        </Link>

      </div>

    </header>
  );
}

export default Navbar;