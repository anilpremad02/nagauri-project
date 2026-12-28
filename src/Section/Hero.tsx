
import { Link } from "react-router-dom";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

import "./../styles/Hero.css";


interface Banner {
  id: number;
  image: string;
  title: string;
  button: string;
  to: string;
}


const banners: Banner[] = [
  {
    id: 1,
    image: "/bannerImage1.webp",
    title: "Nagauri Sringar Men's Ring Collection",
    button: "SHOP NOW",
    to: "/men",
  },
  {
    id: 2,
    image: "/bannerImage2.webp",
    title: "Nagauri Sringar Aesthetic Jewellery Luxury Collection",
    button: "SHOP NOW",
    to: "/women",
  },
  {
    id: 3,
    image: "/bannerImage3.webp",
    title: "Royal Traditional Tadda Banner",
    button: "SHOP NOW",
    to: "/productPage?category=tadda",
  },
  {
    id: 4,
    image: "/bannerImage4.webp",
    title: "Tradition HANSLI With Nagauri Sringar Product",
    button: "SHOP NOW",
    to: "/productPage?category=hansli",
  },
  {
    id: 5,
    image: "/bannerImage5.webp",
    title: "Royal Rajasthani Punchhi",
    button: "SHOP NOW",
    to: "/productPage?category=punchhi",
  },
  {
    id: 6,
    image: "/bannerImage6.webp",
    title: "Royal Rajasthani Bajubandh Collection",
    button: "SHOP NOW",
    to: "/productPage?category=bajubandh",
  },
  {
    id: 7,
    image: "/bannerImage7.webp",
    title: "Hand Made Fancy Jewellery",
    button: "SHOP NOW",
    to: "/productPage?category=fancy",
  },
];


function Hero() {
  return (
    <section className="hero">

      <Swiper
        modules={[Navigation, Pagination, Autoplay]}
        spaceBetween={0}
        slidesPerView={1}
        loop={true}
        navigation={false}
        pagination={{ clickable: true }}
        autoplay={{
          delay: 3500,
          disableOnInteraction: false,
        }}
        speed={800}
        className="heroSwiper"
      >

        {banners.map((banner, index) => (
          <SwiperSlide key={banner.id}>

            <div className="heroSlide">

              <img
                src={banner.image}
                alt={banner.title}
                className="heroImg"
                loading={index === 0 ? "eager" : "lazy"}
              />

              <div className="overlay">

                <div className="heroContent">

                  <h1>{banner.title}</h1>

                  <Link
                    className="heroBtn"
                    to={banner.to}
                  >
                    {banner.button}
                  </Link>

                </div>

              </div>

            </div>

          </SwiperSlide>
        ))}

      </Swiper>

    </section>
  );
}

export default Hero;
