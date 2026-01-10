import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, Button } from "flowbite-react";
import useAuthStore from "../../store/authStore";
import Header from "../../components/User/PersonalKategori/Header";
import CategoryCard from "../../components/User/PersonalKategori/CategoryCard";
import { postCategories } from "../../utils/apiUtils";

// Data kategori
const categories = [
  { name: "Nature", image: "/Category/nature.png" },
  { name: "Culture & Historical", image: "/Category/historical.png" },
  { name: "Recreational", image: "/Category/recreational.png" },
];

const CategoryPage = () => {
  const navigate = useNavigate();
  const registerAuth = useAuthStore((state) => state.registerAuth);
  const auth = useAuthStore((state) => state.auth);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const setAuth = useAuthStore((state) => state.setAuth);
  const setRegisterAuth = useAuthStore((state) => state.setRegisterAuth);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const activeSession = auth ?? registerAuth;

  const [selectedCategories, setSelectedCategories] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (!hasHydrated) return;

    if (!activeSession) {
      navigate("/login", { replace: true });
    }
  }, [activeSession, navigate, hasHydrated]);

  const presetCategories = useMemo(() => {
    if (!activeSession?.category) return [];

    return activeSession.category
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
      .map((item) => {
        const matched = categories.find(
          (category) => category.name.toUpperCase() === item.toUpperCase()
        );
        if (matched) return matched.name;
        return item.charAt(0).toUpperCase() + item.slice(1).toLowerCase();
      })
      .slice(0, 3);
  }, [activeSession?.category]);

  useEffect(() => {
    if (presetCategories.length) {
      setSelectedCategories(presetCategories);
    }
  }, [presetCategories]);

  // Handle pemilihan kategori
  const handleCategorySelect = (category) => {
    setSelectedCategories((prev) => {
      if (prev.includes(category.name)) {
        return prev.filter((item) => item !== category.name); // Unselect
      }
      return [...prev, category.name]; // Allow selecting up to all categories
    });
  };

  // Handle klik "I'm Ready"
  const handleReadyClick = async () => {
    setFeedback(null);

    if (selectedCategories.length === 0) {
      setFeedback({
        type: "failure",
        message: "Please select at least one category to continue.",
      });
      return;
    }

    if (!activeSession || !activeSession.token) {
      setFeedback({
        type: "failure",
        message: "Your session has expired. Please log in again.",
      });
      navigate("/login");
      return;
    }

    if (!activeSession.id_user) {
      setFeedback({
        type: "failure",
        message: "User information is incomplete. Please log in again.",
      });
      navigate("/login");
      return;
    }

    setIsProcessing(true);
    try {
      const response = await postCategories(
        activeSession.id_user,
        selectedCategories,
        activeSession.token
      );
      const { meta, data } = response || {};

      if (meta?.code === 200) {
        const updatedCategory =
          data?.category || selectedCategories.join(",").toUpperCase();

        if (auth) {
          setAuth({ category: updatedCategory });
        }

        if (registerAuth) {
          setRegisterAuth({ ...registerAuth, category: updatedCategory });
        }

        setFeedback({
          type: "success",
          message: meta?.message || "Categories saved successfully!",
        });

        // Clear transitional session after onboarding, then send user to login
        clearAuth();
        setTimeout(() => navigate("/login", { replace: true }), 1200);
      } else {
        setFeedback({
          type: "failure",
          message:
            meta?.message || "Failed to save categories. Please try again.",
        });
      }
    } catch (error) {
      setFeedback({
        type: "failure",
        message:
          error?.response?.data?.meta?.message ||
          error.message ||
          "Failed to save categories. Please try again.",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  if (!hasHydrated) {
    return null;
  }

  if (!activeSession) {
    return null;
  }

  return (
    <div className="min-h-screen my-4 bg-white px-6 sm:px-10 flex flex-col items-center">
      {/* Header */}
      <Header title="Choose Your Style of Adventure!" />

      <p className="text-gray-600 text-center mt-2 max-w-lg">
        Everyone&apos;s got their own vibe, and so do you! Select what suits
        you, and we&apos;ll offer tailored recommendations.
      </p>

      {feedback && (
        <Alert
          color={feedback.type === "success" ? "success" : "failure"}
          className="mt-4 w-full max-w-lg"
        >
          {feedback.message}
        </Alert>
      )}

      {/* Categories */}
      <div className="grid grid-cols-1 sm:grid-cols-1 gap-4 mt-8 w-full">
        {categories.map((category) => (
          <CategoryCard
            key={category.name}
            category={category}
            isSelected={selectedCategories.includes(category.name)}
            onSelect={handleCategorySelect}
          />
        ))}
      </div>

      {/* Ready Button */}
      <div className="flex justify-center mt-10">
        <Button
          color="customBlue"
          size="lg"
          className="px-16 sm:px-32 py-1"
          onClick={handleReadyClick}
          disabled={isProcessing || selectedCategories.length === 0}
          isProcessing={isProcessing}
        >
          I&apos;m Ready to Explore
        </Button>
      </div>
    </div>
  );
};

export default CategoryPage;
