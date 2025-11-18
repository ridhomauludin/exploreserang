import axiosInstance from "../api/axiosInstance";

export const fetchDestinations = async (
  query = "",
  sort = "",
  category = "",
  cityId = null // Ganti dengan cityId
) => {
  try {
    const response = await axiosInstance.get("/destination", {
      params: {
        name: query,
        sort: sort,
        category: category,
        cityId: cityId, // Kirim city.id ke API
      },
    });
    return response.data.destinations || [];
  } catch (err) {
    throw new Error(err.message || "Failed to fetch destinations.");
  }
};

export const fetchDestinationById = async (id) => {
  try {
    const response = await axiosInstance.get(`/destination/${id}`);
    return response.data.destination;
  } catch (err) {
    throw new Error(err.message || "Failed to fetch destination details.");
  }
};

export const fetchPersonalizedDestinations = async (userId) => {
  if (!userId) {
    throw new Error("User ID is required");
  }

  try {
    const response = await axiosInstance.get("/destination/personalized", {
      params: { user_id: userId },
    });
    return response.data.data || [];
  } catch (error) {
    console.error("Error fetching personalized destinations:", error);
    throw new Error(error.message || "Failed to load personalized destinations.");
  }
};

export const fetchNearbyDestinations = async (userId) => {
  if (!userId) {
    throw new Error("User ID is required");
  }

  try {
    const response = await axiosInstance.get("/destination/nearby", {
      params: { user_id: userId },
    });
    const destinations = response.data.data || [];
    const message = response.data.message;
    return { destinations, message };
  } catch (error) {
    console.error("Error fetching nearby destinations:", error);
    const message =
      error.response?.data?.message || "Failed to load nearby destinations.";
    throw new Error(message);
  }
};

export const fetchPopularDestinations = async () => {
  try {
    const response = await axiosInstance.get("/destination/popular");
    return response.data.data || [];
  } catch (error) {
    console.error("Error fetching popular destinations:", error);
    const message =
      error.response?.data?.message || "Failed to load popular destinations.";
    throw new Error(message);
  }
};

export const fetchAIRecommendations = async (userId) => {
  if (!userId) {
    throw new Error("User ID is required");
  }

  try {
    const response = await axiosInstance.get(
      "/destination/ai/recommendations",
      {
        params: { user_id: userId },
      }
    );
    return (
      response.data?.data || {
        personalized: [],
        nearby: [],
        popular: [],
      }
    );
  } catch (error) {
    console.error("Error fetching AI recommendations:", error);
    const status = error.response?.status;
    if (status === 404) {
      // Backend belum mendukung endpoint ini di lingkungan tertentu.
      try {
        const fallback = await fetchDestinations();
        return {
          personalized: fallback.slice(0, 6),
          nearby: [],
          popular: [],
        };
      } catch (fallbackError) {
        console.error("Fallback recommendations failed:", fallbackError);
      }
      return {
        personalized: [],
        nearby: [],
        popular: [],
      };
    }
    const message =
      error.response?.data?.meta?.message ||
      error.response?.data?.message ||
      "Failed to load AI recommendations.";
    throw new Error(message);
  }
};

export const fetchDestinationsAPI = async (cityId) => {
  const response = await axiosInstance.get(`/destination?city=${cityId}`);
  console.log(response);
  return response.data.destinations || [];
};

export const postCategories = async (userID, categories, token) => {
  try {
    const config = token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : undefined;

    const response = await axiosInstance.post(
      "/user/category",
      { UserID: userID, category: categories },
      config
    );
    return response.data; // Mengembalikan meta & data
  } catch (error) {
    console.error("Error posting categories:", error);
    throw error; // Lempar error agar bisa ditangkap di komponen
  }
};

export const submitDestinationReview = async (destinationId, payload) => {
  try {
    const response = await axiosInstance.post(
      `/destination/${destinationId}/reviews`,
      payload
    );
    return response.data.data;
  } catch (error) {
    const message =
      error.response?.data?.meta?.message ||
      error.response?.data?.message ||
      "Failed to submit review.";
    throw new Error(message);
  }
};

export const fetchDestinationReviews = async (destinationId) => {
  try {
    const response = await axiosInstance.get(
      `/destination/${destinationId}/reviews`
    );
    return response.data.data;
  } catch (error) {
    const message =
      error.response?.data?.meta?.message ||
      error.response?.data?.message ||
      "Failed to load reviews.";
    throw new Error(message);
  }
};
