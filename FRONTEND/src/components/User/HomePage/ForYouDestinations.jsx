import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import DestinationCard from "../../common/DestinationCard";
import SkeletonCard from "../../common/SkeletonCard";
import useAuthStore from "../../../store/authStore";
import { fetchPersonalizedDestinations } from "../../../utils/apiUtils";

const ForYouDestinations = () => {
  const { auth } = useAuthStore();
  const { registerAuth } = useAuthStore();

  const userId = auth?.id_user || registerAuth?.id_user;
  const userCategory = auth?.category || registerAuth?.category || "";

  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const selectedCategories = useMemo(
    () =>
      userCategory
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    [userCategory]
  );

  useEffect(() => {
    if (!userId || selectedCategories.length === 0) {
      setDestinations([]);
      setError(null);
      return;
    }

    const loadDestinations = async () => {
      setLoading(true);
      try {
        const data = await fetchPersonalizedDestinations(userId);
        setDestinations(data);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadDestinations();
  }, [userId, selectedCategories]);

  const renderContent = () => {
    if (!userId) {
      return (
        <p className="text-sm text-gray-600 text-center">
          Please log in to get personalized recommendations.
        </p>
      );
    }

    if (selectedCategories.length === 0) {
      return (
        <p className="text-sm text-gray-600">
          Choose your preferred categories so we can tailor destinations just
          for you.{" "}
          <Link to="/category" className="text-blue-500 hover:underline">
            Select categories
          </Link>
          .
        </p>
      );
    }

    if (loading) {
      return (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      );
    }

    if (error) {
      return <p className="text-sm text-red-500 text-center">{error}</p>;
    }

    if (destinations.length === 0) {
      return (
        <p className="text-sm text-gray-600">
          We couldn’t find destinations that match your preferences yet. Try
          exploring different categories.
        </p>
      );
    }

    return (
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {destinations.map((destination) => (
          <DestinationCard key={destination.id} destination={destination} />
        ))}
      </div>
    );
  };

  return (
    <section className="py-10">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">For you</h2>
          {selectedCategories.length > 0 && (
            <p className="text-sm text-gray-500">
              Based on your interest in{" "}
              {selectedCategories.map((category, index) => (
                <span key={category} className="font-medium">
                  {category.toLowerCase()}
                  {index < selectedCategories.length - 1 ? ", " : ""}
                </span>
              ))}
              .
            </p>
          )}
        </div>
        <Link
          to="/category"
          className="text-sm text-blue-500 hover:underline font-medium"
        >
          Adjust preferences
        </Link>
      </div>
      {renderContent()}
    </section>
  );
};

export default ForYouDestinations;
