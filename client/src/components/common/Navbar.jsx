import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import logo from "../../assets/logo.png";

function Navbar({ onMenuClick }) {
  const { user, isAdmin } = useAuth();
  const { totals } = useCart();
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