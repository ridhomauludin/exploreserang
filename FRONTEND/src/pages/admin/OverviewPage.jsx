import { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import Card from "../../components/Admin/Card";
import SingleBarChart from "../../components/Admin/BarChart";
import HorizontalBarChart from "../../components/Admin/HorizontalBarChart";
import { HiUser, HiMap, HiPlay } from "react-icons/hi";
import { Spinner } from "flowbite-react";

const OverviewPage = () => {
  const [stats, setStats] = useState({
    totalUser: 0,
    totalDestination: 0,
    totalContent: 0,
  });
  const [destinationStats, setDestinationStats] = useState([]);
  const [statsError, setStatsError] = useState("");
  const [loading, setLoading] = useState(true);

  const formatRating = (value) => {
    if (typeof value === "number" && !Number.isNaN(value)) {
      return value.toFixed(1);
    }
        return "0.0";
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const [countResult, destinationResult] = await Promise.allSettled([
        axiosInstance.get("/dashboard/count-data"),
        axiosInstance.get("/dashboard/destination-stats", { params: { limit: 6 } }),
      ]);

      if (countResult.status === "fulfilled") {
        const { destination, user, videoContent } = countResult.value.data.data;
        setStats({
          totalUser: user || 0,
          totalDestination: destination || 0,
          totalContent: videoContent || 0,
        });
      } else {
        console.error("Error fetching count data:", countResult.reason);
      }

      if (destinationResult.status === "fulfilled") {
        setDestinationStats(destinationResult.value.data.data || []);
        setStatsError("");
      } else {
        console.error("Error fetching destination stats:", destinationResult.reason);
        setDestinationStats([]);
        setStatsError("Unable to load destination review statistics right now.");
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      setStatsError("Unable to load destination review statistics right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const maxReviewCount = destinationStats.reduce(
    (max, stat) => Math.max(max, stat.review_count || 0),
    0
  );

  return (
    <div>
      {loading ? (
        <div className="flex justify-center items-center my-5">
          <Spinner size="lg" aria-label="Loading data..." />
        </div>
      ) : (
        <>
          <div className="flex flex-col md:flex-row w-full gap-5 my-5 md:h-44">
            <Card
              title="Total User"
              totalData={stats.totalUser}
              icon={<HiUser size={30} />}
              className="flex-grow"
            />
            <Card
              title="Total Destination"
              totalData={stats.totalDestination}
              icon={<HiMap size={30} />}
              className="flex-grow"
            />
            <Card
              title="Total Content"
              totalData={stats.totalContent}
              icon={<HiPlay size={30} />}
              className="flex-grow"
            />
          </div>
          <div className="App">
            <h1 className="font-bold text-xl">Overall User</h1>
            <SingleBarChart />
          </div>
          <div className="App">
            <HorizontalBarChart />
          </div>
          <div className="bg-white rounded-3xl shadow-lg p-6 my-5">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
              <div>
                <h2 className="text-xl font-semibold text-gray-800">Destination Review Stats</h2>
                <p className="text-sm text-gray-500">
                  Average ratings and review volume per destination
                </p>
              </div>
              {destinationStats.length > 0 && (
                <span className="text-xs font-medium text-gray-500">
                  Showing top {destinationStats.length} destinations
                </span>
              )}
            </div>
            {statsError ? (
              <p className="text-sm text-red-500">{statsError}</p>
            ) : destinationStats.length === 0 ? (
              <p className="text-sm text-gray-500">
                Review statistics will appear once destinations receive reviews.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-600">
                  <thead className="text-xs uppercase text-gray-500 border-b">
                    <tr>
                      <th className="py-3 pr-4 font-semibold">Destination</th>
                      <th className="py-3 pr-4 font-semibold">Reviews</th>
                      <th className="py-3 text-right font-semibold">Avg. Rating</th>
                    </tr>
                  </thead>
                  <tbody>
                    {destinationStats.map((stat, index) => {
                      const reviewCount = stat.review_count || 0;
                      const percentage = maxReviewCount
                        ? Math.round((reviewCount / maxReviewCount) * 100)
                        : 0;

                      return (
                        <tr key={stat.destination_id ?? index} className="border-b last:border-b-0">
                          <td className="py-4 pr-4">
                            <p className="font-semibold text-gray-800">{stat.destination_name}</p>
                            <p className="text-xs text-gray-500">
                              {stat.city_name || "Unknown City"} • {stat.category || "Uncategorized"}
                            </p>
                          </td>
                          <td className="py-4 pr-4">
                            <div className="flex items-center gap-3">
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                  className="h-2 rounded-full bg-gradient-to-r from-sky-500 to-sky-300"
                                  style={{ width: `${percentage}%` }}
                                ></div>
                              </div>
                              <span className="text-sm font-semibold text-gray-800">{reviewCount}</span>
                            </div>
                          </td>
                          <td className="py-4 text-right">
                            <span className="text-base font-semibold text-gray-800">
                              {formatRating(stat.average_rating)}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default OverviewPage;
