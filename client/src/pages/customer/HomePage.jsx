import { Link } from "react-router-dom";
import { products } from "../../data/catalogData";
import ProductCard from "../../components/common/ProductCard";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, EffectFade } from "swiper/modules";

import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/effect-fade";

function HomePage() {
  const slides = [
    {
      tag: "TRENDING NOW",
      title: "MAIN CHARACTER ENERGY",
      description: "Discover styles that make every moment special.",
      image: "/images/hero-image-1.png"
    },
    {
      tag: "WOMEN COLLECTION",
      title: "TIMELESS ELEGANCE",
      description: "Traditional beauty with a modern touch.",
      image: "/images/hero-image-2.png"
    },
    {
      tag: "MEN COLLECTION",
      title: "DEFINE YOUR STYLE",
      description: "Discover fashion made for your personality.",
      image: "/images/hero-image-3.png"
    },
    {
      tag: "KIDS COLLECTION",
      title: "LITTLE STYLES, BIG MOMENTS",
      description: "Beautiful styles for every little occasion.",
      image: "/images/hero-image-4.png"
    }
  ];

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
        >

          {slides.map((slide, index) => (

            <SwiperSlide key={index}>

              <div className="hero-slide">

                <img
                  src={slide.image}
                  alt={slide.title}
                  className="hero-slide-image"
                />

                <div className="hero-slide-overlay"></div>

                <div className="hero-slide-content">

                  <p>{slide.tag}</p>

                  <h1>{slide.title}</h1>

                  <span>{slide.description}</span>

                  <Link to="/shop" className="hero-slide-btn">
                    EXPLORE COLLECTION →
                  </Link>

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
            <img src="/images/kids-collection.png" alt="Kids" />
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

        <div className="product-grid">

          {products.filter(p => p.isNew).map(product => (
            <ProductCard key={product.id} product={product} />
          ))}

        </div>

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