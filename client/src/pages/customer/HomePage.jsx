<<<<<<< HEAD
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import { products as fallbackProducts } from "../../data/catalogData";
=======
import "./HomePage.css";
import { Link } from "react-router-dom";
import { getProducts } from "../../data/store";
>>>>>>> de304b0a314b2a2ca17ba68a48b90e166df010dd
import ProductCard from "../../components/common/ProductCard";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";

import "swiper/css";
import "swiper/css/pagination";

function HomePage() {
<<<<<<< HEAD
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
=======

  const products = getProducts({ onlyActive: true });

  // HERO SLIDER DATA
>>>>>>> de304b0a314b2a2ca17ba68a48b90e166df010dd

  const slides = [
    {
      badge: "FLAT 50% OFF • LIMITED DROP",
      tag: "WEARHUB SIGNATURE EDIT • DROP 01",
      title: "BOLD BY DESIGN.",
      description:
        "Statement cuts, rich textures, and effortless daily essentials crafted to turn heads.",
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
      description:
        "Fluid silhouettes, delicate details, and modern fits made from day to evening.",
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
      description:
        "Clean tailoring, textured fabrics, and everyday street staples built for confidence.",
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
      description:
        "Soft breathable fabrics and vibrant styles made for non-stop play and comfort.",
      image: "/images/hero-image-4.png",
      ctaText: "SHOP KIDS →",
      ctaLink: "/shop?category=Kids",
      exploreText: "EXPLORE KIDS EDIT",
      exploreLink: "/shop?category=Kids&view=edit"
    }
  ];

  // CATEGORY DATA

  const categories = [
    {
      name: "Women",
      image: "/images/women-collection.png"
    },
    {
      name: "Men",
      image: "/images/men-collection.png"
    },
    {
      name: "Kids",
      image: "/images/kid-collection.png"
    },
    
  ];

  // IMAGE ERROR HANDLER

  const handleImageError = (event) => {
    const img = event.currentTarget;

    if (!img.dataset.retried && img.src.endsWith(".png")) {
      img.dataset.retried = "true";
      img.src = img.src.replace(/\.png$/, ".jpg");
    } else {
      img.style.visibility = "hidden";
    }
  };

  return (
    <div className="home-page">

      {/* HERO IMAGE CAROUSEL */}

      <section className="hero-carousel">

        <Swiper
          modules={[Autoplay, Pagination]}
          effect="slide"
          slidesPerView={1}
          spaceBetween={0}
          loop={true}
          autoplay={{
            delay: 4500,
            disableOnInteraction: false
          }}
          pagination={{
            clickable: true
          }}
          speed={600}
          className="hero-swiper"
        >

          {slides.map((slide, index) => (

            <SwiperSlide key={index}>

              <div className="hero-slide">

                <img
                  src={slide.image}
                  alt={slide.title}
                  className="hero-slide-image"
                  onError={handleImageError}
                />

                <div className="hero-slide-overlay" />

                <div className="hero-slide-content">

                  <div className="hero-slide-badge">
                    {slide.badge}
                  </div>

                  <p className="hero-slide-tag">
                    {slide.tag}
                  </p>

                  <h1>{slide.title}</h1>

                  <span className="hero-slide-description">
                    {slide.description}
                  </span>

                  <div className="hero-slide-actions">

                    <Link
                      to={slide.ctaLink}
                      className="hero-slide-btn"
                    >
                      {slide.ctaText}
                    </Link>

                    <Link
                      to={slide.exploreLink}
                      className="hero-explore-btn"
                    >
                      {slide.exploreText}
                    </Link>

                  </div>

                </div>

              </div>

            </SwiperSlide>

          ))}

        </Swiper>

      </section>


      {/* SHOP BY CATEGORY */}

      <section className="section category-section">

        <div className="section-heading">

          <p>EXPLORE OUR WORLD</p>

          <h2>SHOP BY CATEGORY</h2>

          <span>
            Discover fashion for every occasion.
          </span>

        </div>

        <div className="category-grid">

          {categories.map((category) => (

            <Link
              key={category.name}
              to={`/shop?category=${category.name}`}
              className="category-card"
            >

              <img
                src={category.image}
                alt={category.name}
                onError={handleImageError}
              />

              <div>

                <h3>
                  {category.name.toUpperCase()}
                </h3>

                <span>
                  EXPLORE COLLECTION →
                </span>

              </div>

            </Link>

          ))}

        </div>

      </section>


      {/* NEW ARRIVALS */}

      <section className="section arrivals-section">

        <div className="section-heading">

          <p>JUST LANDED</p>

          <h2>NEW ARRIVALS</h2>

          <span>
            Explore the latest additions to our collection.
          </span>

        </div>

<<<<<<< HEAD
        {loadingProducts ? (
          <p style={{ textAlign: "center", padding: "24px 0" }}>Loading products...</p>
        ) : (
          <div className="product-grid">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
=======
        <div className="product-grid">

          {products
            .filter((product) => product.isNew)
            .map((product) => (

              <ProductCard
                key={product.id}
                product={product}
              />

            ))}

        </div>
>>>>>>> de304b0a314b2a2ca17ba68a48b90e166df010dd

        <div className="center-button">

          <Link
            to="/shop"
            className="outline-btn"
          >
            VIEW ALL PRODUCTS
          </Link>

        </div>

      </section>


      {/* PROMOTIONAL BANNER */}

      <section className="promo-section">

        <div className="promo-image">

          <img
            src="/images/women-collection.png"
            alt="WearHub seasonal fashion"
            onError={handleImageError}
          />

        </div>

        <div className="promo-content">

          <p>TIMELESS STYLE. MODERN YOU.</p>

          <h2>
            YOUR STYLE,
            <br />
            YOUR STORY.
          </h2>

          <span>
            Discover carefully selected designs
            for every moment.
          </span>

          <Link
            to="/shop"
            className="primary-btn"
          >
            SHOP NOW →
          </Link>

        </div>

      </section>


      {/* SHOPPING BAG SECTION */}

      <section className="home-cart-section">

        <div>

          <p>YOUR FAVORITE STYLES</p>

          <h2>YOUR SHOPPING BAG</h2>

          <span>
            Review your selected products and complete
            your shopping experience.
          </span>

          <Link
            to="/cart"
            className="home-cart-btn"
          >
            VIEW SHOPPING BAG →
          </Link>

        </div>

      </section>


      {/* BRAND VALUES */}

      <section className="features-section">

        <div>

          <span>✧</span>

          <h4>QUALITY FIRST</h4>

          <p>
            Thoughtfully selected fashion and quality.
          </p>

        </div>

        <div>

          <span>♡</span>

          <h4>TIMELESS DESIGNS</h4>

          <p>
            Styles that stay beautiful beyond trends.
          </p>

        </div>

        <div>

          <span>✦</span>

          <h4>MADE FOR YOU</h4>

          <p>
            Fashion for every personality and occasion.
          </p>

        </div>

      </section>

    </div>
  );
}

export default HomePage;
