import React from "react";
import { Carousel } from "flowbite-react";

const HeroImageSection = ({
  images,
  category,
  cityName,
  destinationName,
}) => {
  const categoryFallbackMap = {
    nature: "/Category/nature.png",
    "eco tourism": "/Category/recreational.png",
    ecotourism: "/Category/recreational.png",
    "eco-tourism": "/Category/recreational.png",
    culture: "/Category/historical.png",
    historical: "/Category/historical.png",
    recreational: "/Category/recreational.png",
  };

  const placeholderImage = "/LandingPage/Hero-Section.jpg";

  const resolveImageUrl = (url) => {
    if (!url) return null;
    if (/^https?:\/\//i.test(url)) return url;

    const normalized = url.startsWith("/") ? url.slice(1) : url;
    const apiBase = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "");
    if (apiBase) {
      return `${apiBase}/${normalized}`;
    }
    return `/${normalized}`;
  };

  const fallbackImage =
    categoryFallbackMap[category?.toLowerCase?.() || ""] ||
    placeholderImage;

  const handleImageError = (event) => {
    const img = event.currentTarget;
    if (!img.dataset.fallbackApplied) {
      img.dataset.fallbackApplied = "true";
      img.src = fallbackImage;
    } else {
      img.src = placeholderImage;
    }
  };

  return (
    <div className="relative w-full h-[500px]">
      <Carousel slideInterval={5000} className="h-full">
        {images && images.length > 0 ? (
          images.map((image, index) => (
            <img
              key={index}
              src={resolveImageUrl(image.url) || fallbackImage}
              alt={
                destinationName
                  ? `${destinationName} image ${index + 1}`
                  : `Destination image ${index + 1}`
              }
              className="rounded-lg shadow-lg w-full h-full object-cover object-center"
              data-fallback-applied="false"
              onError={handleImageError}
            />
          ))
        ) : (
          <img
            src={fallbackImage}
            alt={destinationName || cityName || "Destination"}
            className="rounded-lg shadow-lg w-full h-full object-cover object-center "
            data-fallback-applied="true"
            onError={handleImageError}
          />
        )}
      </Carousel>
    </div>
  );
};

export default HeroImageSection;
