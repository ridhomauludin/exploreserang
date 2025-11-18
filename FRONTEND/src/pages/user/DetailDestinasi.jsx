import { useState, useEffect, useMemo } from "react";
import { useParams } from "react-router-dom";
import HeroImageSection from "../../components/User/DetailDestinasi/HeroSection";
import TitleAndInfoSection from "../../components/User/DetailDestinasi/TittleAndInfoSection";
import DescriptionSection from "../../components/User/DetailDestinasi/DescriptionSection";
import FacilitiesSection from "../../components/User/DetailDestinasi/FacilitiesSection";
import VideoSection from "../../components/User/DetailDestinasi/VideoSection";
import HeroImageSkeleton from "../../components/User/DetailDestinasi/HeroSectionSkeleton";
import TitleAndInfoSkeleton from "../../components/User/DetailDestinasi/TitleAndInfoSkeleton";
import DescriptionSkeleton from "../../components/User/DetailDestinasi/DescriptionSkeleton";
import FacilitiesSkeleton from "../../components/User/DetailDestinasi/FacilitiesSkeleton";
import VideoSectionSkeleton from "../../components/User/DetailDestinasi/VideoSectionSkeleton";
import {
  fetchDestinationById,
  submitDestinationReview,
} from "../../utils/apiUtils"; // Sesuaikan dengan lokasi file
import SimilarDestinations from "../../components/User/DetailDestinasi/SimilarDestination"; // Import komponen SimilarDestinations
import NotFoundPageUser from "./NotFoundUser";
import ReviewSection from "../../components/User/DetailDestinasi/ReviewSection";
import useAuthStore from "../../store/authStore";

const DestinationDetail = () => {
  const { id } = useParams();
  const [destination, setDestination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(null);
  const [reviewCount, setReviewCount] = useState(0);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");
  const { auth, registerAuth } = useAuthStore();
  const currentUserId = auth?.id_user || registerAuth?.id_user;
  useEffect(() => {
    const fetchDestination = async () => {
      try {
        const data = await fetchDestinationById(id); // Ambil detail destinasi
        setDestination(data);
        setReviews(data.reviews || []);
        setAverageRating(
          typeof data.average_rating === "number" ? data.average_rating : null
        );
        setReviewCount(data.review_count || 0);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDestination();
  }, [id]);

  const existingReview = useMemo(() => {
    if (!currentUserId) return null;
    return reviews.find((review) => review.user?.id === currentUserId) || null;
  }, [reviews, currentUserId]);

  if (loading) {
    return (
      <section className="py-10 px-6 mx-auto font-poppins space-y-10">
        <HeroImageSkeleton />
        <TitleAndInfoSkeleton />
        <div className="py-5  w-24 rounded-full bg-gray-300 animate-pulse"></div>
        <DescriptionSkeleton />
        <FacilitiesSkeleton />
        <VideoSectionSkeleton />
      </section>
    );
  }

  const handleReviewSubmit = async ({ rating, comment }) => {
    if (!destination) return;
    setIsSubmittingReview(true);
    setReviewError("");
    setReviewSuccess("");
    try {
      const data = await submitDestinationReview(destination.id, {
        rating,
        comment,
      });
      if (data?.review) {
        setReviews((prevReviews = []) => {
          const remaining = prevReviews.filter(
            (review) => review.id !== data.review.id
          );
          return [data.review, ...remaining];
        });
      }
      if (typeof data?.average_rating === "number") {
        setAverageRating(data.average_rating);
      }
      if (typeof data?.review_count === "number") {
        setReviewCount(data.review_count);
      }
      setReviewSuccess("Your review has been saved successfully.");
    } catch (err) {
      setReviewError(err.message || "Failed to submit review.");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  if (error || !destination) {
    return <NotFoundPageUser />;
  }

  return (
    <section className="py-10 px-6 mx-auto font-poppins">
      {/* Hero Image */}
      <HeroImageSection
        images={destination.images}
        category={destination.category}
        cityName={destination.city?.name}
        destinationName={destination.name}
      />
      {/* Title and Info */}
      <TitleAndInfoSection destination={destination} />
      <div className="flex mt-5">
        <div className="bg-sky-500 text-white rounded-full py-2 px-6 transform transition-transform duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-sky-200 ">
          {destination.category}
        </div>
      </div>
      {/* Description */}
      <DescriptionSection description={destination.description} />
      {/* Facilities Section */}
      <FacilitiesSection facilities={destination.facilities} />
      {/* Video Section */}
      <VideoSection videos={destination.video_contents} />
      <ReviewSection
        reviews={reviews}
        averageRating={averageRating ?? 0}
        reviewCount={reviewCount}
        onSubmit={handleReviewSubmit}
        isSubmitting={isSubmittingReview}
        existingReview={existingReview}
        errorMessage={reviewError}
        successMessage={reviewSuccess}
      />

      {/* Rekomendasi Destinasi Serupa */}
      <SimilarDestinations
        category={destination.category}
        currentDestinationId={destination.id}
        city={destination.city}
      />
    </section>
  );
};

export default DestinationDetail;
