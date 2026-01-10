import React from "react";
import { Link } from "react-router-dom";

const DestinationCard = ({ destination }) => {
  if (!destination) {
    return (
      <div className="border border-gray-100 rounded-lg shadow-lg p-4 bg-white text-center">
        <p className="text-gray-500">Destination data is not available.</p>
      </div>
    );
  }

  const placeholderImage = "/LandingPage/Hero-Section.jpg";

  const categoryFallbackMap = {
    nature: "/Category/nature.png",
    "eco tourism": "/Category/recreational.png",
    ecotourism: "/Category/recreational.png",
    "eco-tourism": "/Category/recreational.png",
    culture: "/Category/historical.png",
    historical: "/Category/historical.png",
    recreational: "/Category/recreational.png",
  };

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

  const destinationId =
    destination.id ??
    destination.ID ??
    destination.destination_id ??
    destination.destinationId ??
    null;

  const primaryImage =
    destination.images && destination.images.length > 0
      ? resolveImageUrl(destination.images[0]?.url)
      : null;

  const fallbackByCategory =
    categoryFallbackMap[destination.category?.toLowerCase?.() || ""] ||
    placeholderImage;

  const imageUrl = primaryImage || fallbackByCategory;

  const handleImageError = (event) => {
    const img = event.currentTarget;
    if (!img.dataset.fallbackApplied && primaryImage) {
      img.dataset.fallbackApplied = "true";
      img.src = fallbackByCategory;
    } else {
      img.src = placeholderImage;
    }
  };

  const categoryLabel = destination.category
    ? destination.category.charAt(0).toUpperCase() +
      destination.category.slice(1).toLowerCase()
    : null;

  const viewCount =
    typeof destination.view_count === "number"
      ? destination.view_count
      : typeof destination.viewCount === "number"
      ? destination.viewCount
      : null;

  const averageRating =
    typeof destination.average_rating === "number"
      ? destination.average_rating
      : typeof destination.averageRating === "number"
      ? destination.averageRating
      : null;

  const reviewCount =
    typeof destination.review_count === "number"
      ? destination.review_count
      : typeof destination.reviewCount === "number"
      ? destination.reviewCount
      : null;

  return (
    <div className="border border-gray-100 rounded-lg shadow-lg p-4 bg-white transform transition-transform duration-300 hover:-translate-y-2 hover:shadow-xl">
      <Link to={destinationId ? `/${destinationId}` : "#"}>
        <img
          src={imageUrl}
          alt={destination.name || "Placeholder"}
          className="w-[350px] h-[100px] md:h-[140px] rounded-md hover:opacity-90 transition object-cover object-center"
          data-fallback-applied={primaryImage ? "false" : "true"}
          onError={handleImageError}
        />

        <div className="mt-2 space-y-1">
          {categoryLabel && (
            <span className="inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-600">
              {categoryLabel}
            </span>
          )}
          <h5 className="text-md font-bold leading-tight line-clamp-1 text-sky-900 dark:text-white">
            {destination.name || "Unknown Destination"}
          </h5>
          <p className="text-sm leading-tight text-gray-700 dark:text-gray-400 line-clamp-1">
            {destination.address || "No Address Available"}
          </p>
          {(averageRating !== null || reviewCount !== null || viewCount !== null) && (
            <div className="flex items-center justify-between text-xs text-gray-500 mt-1">
              {averageRating !== null && (
                <div className="flex items-center gap-1">
                  <span className="text-yellow-500">★</span>
                  <span>{averageRating.toFixed(1)}</span>
                  {reviewCount !== null && reviewCount > 0 && (
                    <span className="text-gray-400">({reviewCount})</span>
                  )}
                </div>
              )}
              {typeof viewCount === "number" && viewCount > 0 && (
                <span>{viewCount.toLocaleString()} views</span>
              )}
            </div>
          )}
        </div>
      </Link>
    </div>
  );
};

export default DestinationCard;
