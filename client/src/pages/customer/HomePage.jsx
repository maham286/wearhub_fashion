import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import { products as fallbackProducts } from "../../data/catalogData";
import ProductCard from "../../components/common/ProductCard";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, EffectFade } from "swiper/modules";

import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/effect-fade";

function HomePage() {
  const [newArrivals, setNewArrivals] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  useEffect(() => {
    let active = true;

    api
      .get("/products/index.php")
      .then(({ data }) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : data?.products || [];
        const filtered = list.filter((p) => Boolean(p.isNew || p.is_new));
        setNewArrivals(filtered.length > 0 ? filtered.slice(0, 8) : list.slice(0, 8));
      })
      .catch(() => {
        if (!active) return;
        const fallbackFiltered = (fallbackProducts || []).filter((p) => p.isNew);
        setNewArrivals(fallbackFiltered);
      })
      .finally(() => {
        if (active) setLoadingProducts(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const slides = [
    {
      badge: "FLAT 50% OFF • LIMITED DROP",
      tag: "WEARHUB SIGNATURE EDIT • DROP 01",
      title: "BOLD BY DESIGN.",
      description: "Statement cuts, rich textures, and effortless daily essentials crafted to turn heads.",
      image: "/images/hero-image-1.png",
      ctaText: "SHOP NEW DROP →",
      ctaLink: "/shop?tag=new",
      exploreText: "VIEW SALE EDIT",
      exploreLink: "/shop?sale=50"
    },
    {
      badge: "NEW SEASON ARRIVALS",
      tag: "WOMEN COLLECTION",
      title: "EFFORTLESS GRACE.",
      description: "Fluid silhouettes, delicate details, and modern fits made from day to evening.",
      image: "/images/hero-image-2.png",
      ctaText: "SHOP WOMEN →",
      ctaLink: "/shop?category=Women",
      exploreText: "EXPLORE WOMEN LOOKBOOK",
      exploreLink: "/shop?category=Women&view=lookbook"
    },
    {
      badge: "TRENDING ESSENTIALS",
      tag: "MEN COLLECTION",
      title: "SHARP & UNAPOLOGETIC.",
      description: "Clean tailoring, textured fabrics, and everyday street staples built for confidence.",
      image: "/images/hero-image-3.png",
      ctaText: "SHOP MEN →",
      ctaLink: "/shop?category=Men",
      exploreText: "EXPLORE MEN EDIT",
      exploreLink: "/shop?category=Men&view=edit"
    },
    {
      badge: "PLAYFUL & COZY",
      tag: "KIDS COLLECTION",
      title: "BIG VIBES, LITTLE ICONS.",
      description: "Soft breathable fabrics and vibrant styles made for non-stop play and comfort.",
      image: "/images/hero-image-4.png",
      ctaText: "SHOP KIDS →",
      ctaLink: "/shop?category=Kids",
      exploreText: "EXPLORE KIDS EDIT",
      exploreLink: "/shop?category=Kids&view=edit"
    }
  ];

  const heroSlideStyle = {
    width: "100%",
    height: "85vh",
    minHeight: "520px",
    maxHeight: "780px",
    position: "relative",
    overflow: "hidden"
  };

  const heroImageStyle = {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    objectPosition: "center",
    display: "block"
  };

  const overlayStyle = {
    position: "absolute",
    inset: 0,
    background: "linear-gradient(to top, rgba(0,0,0,0.72), rgba(0,0,0,0.25))",
    zIndex: 2,
    pointerEvents: "none"
  };

  const contentStyle = {
    position: "absolute",
    left: "6%",
    bottom: "12%",
    maxWidth: "620px",
    color: "#ffffff",
    zIndex: 5
  };

  const badgeStyle = {
    display: "inline-block",
    padding: "5px 12px",
    marginBottom: "10px",
    backgroundColor: "#ffffff",
    color: "#111111",
    fontSize: "11px",
    fontWeight: "700",
    letterSpacing: "1.8px",
    textTransform: "uppercase"
  };

  const titleStyle = {
    color: "#ffffff",
    margin: "6px 0 10px",
    fontSize: "clamp(2rem, 4.5vw, 3.6rem)",
    lineHeight: 1.08,
    fontWeight: "700"
  };

  const descStyle = {
    display: "block",
    color: "#f3f4f6",
    fontSize: "15px",
    lineHeight: 1.5,
    maxWidth: "500px"
  };

  const actionGroupStyle = {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
    marginTop: "16px"
  };

  const primaryCtaStyle = {
    display: "inline-block",
    padding: "11px 20px",
    backgroundColor: "#ffffff",
    color: "#111111",
    textDecoration: "none",
    fontSize: "12px",
    fontWeight: "700",
    letterSpacing: "1.5px",
    textTransform: "uppercase"
  };

  const secondaryExploreStyle = {
    display: "inline-block",
    padding: "10px 18px",
    border: "1px solid rgba(255, 255, 255, 0.9)",
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    color: "#ffffff",
    textDecoration: "none",
    fontSize: "12px",
    letterSpacing: "1.5px",
    textTransform: "uppercase"
  };

  return (
    <div className="home-page">

      {/* HERO IMAGE CAROUSEL */}

      <section className="hero-carousel">

        <Swiper
          modules={[Autoplay, Pagination, EffectFade]}
          effect="fade"
          loop={true}
          autoplay={{
            delay: 4500,
            disableOnInteraction: false
          }}
          pagination={{
            clickable: true
          }}
          speed={1000}
          className="hero-swiper"
          style={{ width: "100%", height: "85vh", minHeight: "520px", maxHeight: "780px" }}
        >

          {slides.map((slide, index) => (

            <SwiperSlide key={index} style={{ width: "100%", height: "100%" }}>

              <div className="hero-slide" style={heroSlideStyle}>

                <img
                  src={slide.image}
                  alt={slide.title}
                  className="hero-slide-image"
                  style={heroImageStyle}
                />

                <div className="hero-slide-overlay" style={overlayStyle}></div>

                <div className="hero-slide-content" style={contentStyle}>

                  <div className="hero-slide-badge" style={badgeStyle}>
                    {slide.badge}
                  </div>

                  <p style={{ color: "#e5e7eb", margin: "0 0 4px", fontSize: "12px", letterSpacing: "2px" }}>
                    {slide.tag}
                  </p>

                  <h1 style={titleStyle}>{slide.title}</h1>

                  <span style={descStyle}>{slide.description}</span>

                  <div className="hero-slide-actions" style={actionGroupStyle}>
                    <Link to={slide.ctaLink} className="hero-slide-btn" style={primaryCtaStyle}>
                      {slide.ctaText}
                    </Link>

                    <Link to={slide.exploreLink} className="hero-explore-btn" style={secondaryExploreStyle}>
                      {slide.exploreText}
                    </Link>
                  </div>

                </div>

              </div>

            </SwiperSlide>

          ))}

        </Swiper>

      </section>


      {/* CATEGORY SECTION */}

      <section className="section category-section">

        <div className="section-heading">
          <p>EXPLORE OUR WORLD</p>
          <h2>SHOP BY CATEGORY</h2>
        </div>

        <div className="category-grid">

          <Link to="/shop?category=Women" className="category-card">
            <img src="/images/women-collection.png" alt="Women" />
            <div>
              <h3>WOMEN</h3>
              <span>EXPLORE COLLECTION →</span>
            </div>
          </Link>

          <Link to="/shop?category=Men" className="category-card">
            <img src="/images/men-collection.png" alt="Men" />
            <div>
              <h3>MEN</h3>
              <span>EXPLORE COLLECTION →</span>
            </div>
          </Link>

          <Link to="/shop?category=Kids" className="category-card">
            <img src="/images/kid-collection.png" alt="Kids" />
            <div>
              <h3>KIDS</h3>
              <span>EXPLORE COLLECTION →</span>
            </div>
          </Link>

        </div>

      </section>


      {/* NEW ARRIVALS */}

      <section className="section arrivals-section">

        <div className="section-heading">
          <p>JUST LANDED</p>
          <h2>NEW ARRIVALS</h2>
          <span>Explore the latest additions to our collection.</span>
        </div>

        {loadingProducts ? (
          <p style={{ textAlign: "center", padding: "24px 0" }}>Loading products...</p>
        ) : (
          <div className="product-grid">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        <div className="center-button">
          <Link to="/shop" className="outline-btn">
            VIEW ALL PRODUCTS
          </Link>
        </div>

      </section>


      {/* PROMOTIONAL BANNER */}

      <section className="promo-section">

        <div className="promo-image">
          <img
            src="/images/women-collection.jpg"
            alt="WearHub seasonal fashion"
          />
        </div>

        <div className="promo-content">

          <p>TIMELESS STYLE. MODERN YOU.</p>

          <h2>YOUR STYLE,<br />YOUR STORY.</h2>

          <span>
            Discover carefully selected designs
            for every moment.
          </span>

          <Link to="/shop" className="primary-btn">
            SHOP NOW →
          </Link>

        </div>

      </section>


      {/* BRAND VALUES */}

      <section className="features-section">

        <div>
          <span>✧</span>
          <h4>QUALITY FIRST</h4>
          <p>Thoughtfully selected fashion and quality.</p>
        </div>

        <div>
          <span>♡</span>
          <h4>TIMELESS DESIGNS</h4>
          <p>Styles that stay beautiful beyond trends.</p>
        </div>

        <div>
          <span>✦</span>
          <h4>MADE FOR YOU</h4>
          <p>Fashion for every personality and occasion.</p>
        </div>

      </section>

    </div>
  );
}

export default HomePage;