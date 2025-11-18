import { useEffect, useMemo, useState } from "react";
import { FaStar } from "react-icons/fa";
import { HiOutlineUserCircle } from "react-icons/hi";

const MAX_RATING = 5;

const ReviewSection = ({
  reviews = [],
  averageRating,
  reviewCount = 0,
  onSubmit,
  isSubmitting = false,
  existingReview = null,
  errorMessage = "",
  successMessage = "",
}) => {
  const [rating, setRating] = useState(existingReview?.rating || 0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState(existingReview?.comment || "");

  useEffect(() => {
    setRating(existingReview?.rating || 0);
    setComment(existingReview?.comment || "");
  }, [existingReview?.id, existingReview?.rating, existingReview?.comment]);

  const isEditing = useMemo(
    () => Boolean(existingReview && existingReview?.id),
    [existingReview]
  );

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!rating || typeof onSubmit !== "function") return;

    onSubmit({
      rating,
      comment: comment.trim(),
    });
  };

  const renderStaticStars = (value) =>
    new Array(MAX_RATING).fill(null).map((_, idx) => {
      const starValue = idx + 1;
      const isActive = starValue <= value;
      return (
        <FaStar
          key={starValue}
          className={isActive ? "text-yellow-400" : "text-gray-300"}
        />
      );
    });

  const displayAverage = averageRating ?? 0;

  return (
    <section className="mt-12 space-y-10 rounded-2xl bg-white p-6 shadow-md">
      <header className="flex flex-col gap-4 border-b border-gray-200 pb-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-sky-900">Traveler Reviews</h2>
          <p className="text-sm text-gray-500">
            Hear from other adventurers who have visited this destination.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-full bg-sky-100 px-4 py-2">
            <FaStar className="text-yellow-400" />
            <span className="text-lg font-semibold text-sky-900">
              {displayAverage.toFixed(1)}
            </span>
          </div>
          <span className="text-sm text-gray-500">
            {reviewCount} {reviewCount === 1 ? "review" : "reviews"}
          </span>
        </div>
      </header>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-gray-200 p-5"
      >
        <div className="flex items-center gap-2">
          {new Array(MAX_RATING).fill(null).map((_, index) => {
            const value = index + 1;
            const isActive = value <= (hoverRating || rating);
            return (
              <button
                key={value}
                type="button"
                onClick={() => setRating(value)}
                onMouseEnter={() => setHoverRating(value)}
                onMouseLeave={() => setHoverRating(0)}
                aria-label={`Set rating to ${value} star${value > 1 ? "s" : ""}`}
              >
                <FaStar
                  className={`text-2xl transition-colors ${
                    isActive ? "text-yellow-400" : "text-gray-300"
                  }`}
                />
              </button>
            );
          })}
          <span className="text-sm text-gray-500">
            {rating ? `${rating} / ${MAX_RATING}` : "Select your rating"}
          </span>
        </div>

        <textarea
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          rows={4}
          className="w-full rounded-lg border border-gray-200 p-3 text-sm text-gray-700 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-300"
          placeholder="Share your experience (optional, max 500 characters)"
          maxLength={500}
        />

        {errorMessage && (
          <p className="text-sm text-red-500" role="alert">
            {errorMessage}
          </p>
        )}
        {successMessage && (
          <p className="text-sm text-green-600" role="status">
            {successMessage}
          </p>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting || rating === 0}
            className="rounded-full bg-sky-600 px-6 py-2 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-gray-300"
          >
            {isSubmitting
              ? "Saving..."
              : isEditing
              ? "Update Review"
              : "Submit Review"}
          </button>
        </div>
      </form>

      <div className="space-y-4">
        {reviews.length === 0 ? (
          <p className="text-center text-sm text-gray-500">
            No reviews yet. Be the first to share your story!
          </p>
        ) : (
          reviews.map((review) => (
            <article
              key={review.id}
              className="rounded-xl border border-gray-200 p-5 shadow-sm"
            >
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="flex items-center gap-3">
                  {review.user?.file ? (
                    <img
                      src={review.user.file}
                      alt={review.user.username || "Traveler"}
                      className="h-12 w-12 rounded-full object-cover"
                    />
                  ) : (
                    <HiOutlineUserCircle className="h-12 w-12 text-sky-500" />
                  )}
                  <div>
                    <p className="text-sm font-semibold text-sky-900">
                      {review.user?.first_name || review.user?.username || "Traveler"}
                    </p>
                    <p className="text-xs text-gray-400">
                      {new Date(review.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {renderStaticStars(review.rating)}
                </div>
              </div>
              {review.comment && (
                <p className="mt-4 text-sm text-gray-600">{review.comment}</p>
              )}
            </article>
          ))
        )}
      </div>
    </section>
  );
};

export default ReviewSection;
