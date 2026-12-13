
import { Link } from "react-router-dom";
import logo from "../../assets/logo.png";

function Navbar({ onMenuClick }) {
  return (
    <header className="navbar">

      <div className="nav-left">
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

      <Link to="/" className="brand-logo">
        <img src={logo} alt="WearHub Fashion" />
      </Link>

      <div className="nav-right">
        <Link to="/shop" className="nav-icon">
          <span>⌕</span>
          <small>SEARCH</small>
        </Link>

        <Link to="/login" className="nav-icon">
          <span>♙</span>
          <small>ACCOUNT</small>
        </Link>

        <Link to="/cart" className="nav-icon">
          <span>♡</span>
          <small>BAG</small>
        </Link>
      </div>

    </header>
  );
}

export default Navbar;
