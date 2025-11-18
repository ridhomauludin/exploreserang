import React, { useEffect, useState } from "react";
import DestinationCard from "../../common/DestinationCard";
import SkeletonCard from "../../common/SkeletonCard";
import { fetchPopularDestinations } from "../../../utils/apiUtils";

const PopularDestinations = () => {
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadDestinations = async () => {
      setLoading(true);
      try {
        const data = await fetchPopularDestinations();
        setDestinations(data);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadDestinations();
  }, []);

  let content;
  if (loading) {
    content = (
      <div className="flex gap-4 overflow-x-auto">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="min-w-[260px] max-w-[260px]">
            <SkeletonCard />
          </div>
        ))}
      </div>
    );
  } else if (error) {
    content = <p className="text-sm text-red-500 text-center">{error}</p>;
  } else if (!destinations.length) {
    content = (
      <p className="text-sm text-gray-600">
        Popular destinations will appear here once views start coming in.
      </p>
    );
  } else {
    content = (
      <div className="flex gap-4 overflow-x-auto pb-2">
        {destinations.map((destination) => (
          <div
            key={destination.id}
            className="flex-shrink-0 min-w-[260px] max-w-[260px]"
          >
            <DestinationCard destination={destination} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <section className="py-10">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">Popular Destinations</h2>
          <p className="text-sm text-gray-500">
            Sorted by the highest view counts from our community.
          </p>
        </div>
      </div>
      {content}
    </section>
  );
};

export default PopularDestinations;
