
import { useState } from "react";
import { Link } from "react-router-dom";

function Sidebar({ isOpen, onClose }) {

  const [womenOpen, setWomenOpen] = useState(false);
  const [easternOpen, setEasternOpen] = useState(false);
  const [westernOpen, setWesternOpen] = useState(false);

  const closeMenu = () => {
    onClose();
    setWomenOpen(false);
    setEasternOpen(false);
    setWesternOpen(false);
  };

  return (
    <>
      {isOpen && (
        <div className="sidebar-overlay" onClick={closeMenu}></div>
      )}

      <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>

        <div className="sidebar-header">
          <h3>WEARHUB</h3>
          <button onClick={closeMenu}>✕</button>
        </div>

        <p className="sidebar-subtitle">DISCOVER YOUR STYLE</p>

        <nav className="sidebar-links">

          <Link to="/" onClick={closeMenu}>Home</Link>

          {/* WOMEN */}
          <div className="menu-group">

            <button
              className="menu-category"
              onClick={() => setWomenOpen(!womenOpen)}
            >
              Women
              <span>{womenOpen ? "−" : "+"}</span>
            </button>

            {womenOpen && (
              <div className="submenu">

                {/* EASTERN */}
                <button
                  className="submenu-category"
                  onClick={() => setEasternOpen(!easternOpen)}
                >
                  Eastern Wear
                  <span>{easternOpen ? "−" : "+"}</span>
                </button>

                {easternOpen && (
                  <div className="nested-menu">
                    <Link
                      to="/shop?category=Women&type=Stitched"
                      onClick={closeMenu}
                    >
                      Stitched
                    </Link>

                    <Link
                      to="/women/unstitched"
                      onClick={closeMenu}
                    >
                      Unstitched
                    </Link>
                  </div>
                )}

                {/* WESTERN */}
                <button
                  className="submenu-category"
                  onClick={() => setWesternOpen(!westernOpen)}
                >
                  Western Wear
                  <span>{westernOpen ? "−" : "+"}</span>
                </button>

                {westernOpen && (
                  <div className="nested-menu">
                    <Link
                      to="/shop?category=Women&type=Western%20Stitched"
                      onClick={closeMenu}
                    >
                      Stitched
                    </Link>

                    <Link
                      to="/shop?category=Women&type=Western%20Unstitched"
                      onClick={closeMenu}
                    >
                      Unstitched
                    </Link>
                  </div>
                )}

              </div>
            )}

          </div>

          {/* MEN */}
          <Link to="/shop?category=Men" onClick={closeMenu}>
            Men
          </Link>

          {/* KIDS */}
          <Link to="/shop?category=Kids" onClick={closeMenu}>
            Kids
          </Link>

          <Link to="/shop" onClick={closeMenu}>Shop All</Link>

        </nav>

        <div className="sidebar-bottom">
          <p>Discover your own style.</p>
          <p>WEARHUB FASHION © 2026</p>
        </div>

      </aside>
    </>
  );
}

export default Sidebar;
