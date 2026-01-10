import { useParams } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { Checkbox, Label } from "flowbite-react";
import { useNavigate } from "react-router-dom";

import PlainCard from "../../components/Admin/PlainCard";
import LabelInput from "../../components/Admin/LabelInput";
import SelectInput from "../../components/Admin/SelectInput";
import { Button } from "flowbite-react";
import {
  FaTimes,
  FaEdit,
  FaSave,
  FaStar,
  FaRegCommentDots,
  FaTrashAlt,
} from "react-icons/fa";
import axiosInstance from "../../api/axiosInstance";
import ConfirmationModal from "../../components/ConfirmationModal";

const availableFacilities = [
  "Toilets",
  "Parking Area",
  "Dining Area",
  "Information Center",
];

const DetailDestination = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [cities, setCities] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    city: "",
    operational_hours: "",
    operational_days: "",
    address: "",
    description: "",
    ticket_price: "",
    facilities: [],
  });
  const [existingImages, setExistingImages] = useState([]);
  const [selectedImages, setSelectedImages] = useState([]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeletingDestination, setIsDeletingDestination] = useState(false);
  const fileInputRef = useRef(null);

  const handleBack = () => {
    navigate(-1);
  };

  const handleDeleteDestination = async () => {
    if (isDeletingDestination) {
      return;
    }

    setIsDeletingDestination(true);
    try {
      await axiosInstance.delete(`/destination/${id}`);
      alert("Destination deleted successfully.");
      navigate("/dashboard/destination");
    } catch (error) {
      console.error(error);
      alert("Failed to delete destination. Please try again.");
    } finally {
      setIsDeletingDestination(false);
      setIsDeleteModalOpen(false);
    }
  };

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        // Fetch destination data
        const destinationResponse = await axiosInstance.get(
          `/destination/${id}`
        );
        const destinationData = destinationResponse.data.destination;

        // Fetch cities
        const cityResponse = await axiosInstance.get("/city");
        setCities(cityResponse.data.cities || []);

        // Set form data
        setFormData({
          name: destinationData.name || "",
          category: destinationData.category || "",
          city: destinationData.city?.name || "",
          operational_hours: destinationData.operational_hours || "",
          operational_days: destinationData.operational_days || "",
          address: destinationData.address || "",
          description: destinationData.description || "",
          ticket_price: destinationData.ticket_price || "",
          facilities: destinationData.facilities || [],
        });
        setExistingImages(
          (destinationData.images || []).map((img) => ({ url: img.url, keep: true }))
        );
        setSelectedImages([]);

        // Set original data
        setData(destinationData);
      } catch (error) {
        console.error(error);
        alert("Gagal memuat data destinasi");
      }
    };

    fetchInitialData();
  }, [id]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFacilityChange = (facility) => {
    setFormData((prev) => {
      const currentFacilities = prev.facilities;
      const newFacilities = currentFacilities.includes(facility)
        ? currentFacilities.filter((f) => f !== facility)
        : [...currentFacilities, facility];

      return {
        ...prev,
        facilities: newFacilities,
      };
    });
  };

  useEffect(() => {
    return () => {
      selectedImages.forEach((image) => {
        if (image.preview) {
          URL.revokeObjectURL(image.preview);
        }
      });
    };
  }, [selectedImages]);

  const handleImageSelect = (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) {
      return;
    }

    const maxFiles = 6;
    if (selectedImages.length + files.length > maxFiles) {
      alert(`You can upload up to ${maxFiles} images.`);
      event.target.value = "";
      return;
    }

    const entries = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    setSelectedImages((prev) => [...prev, ...entries]);
    event.target.value = "";
  };

  const handleRemoveUploadedImage = (index) => {
    setSelectedImages((prev) => {
      const next = [...prev];
      const [removed] = next.splice(index, 1);
      if (removed?.preview) {
        URL.revokeObjectURL(removed.preview);
      }
      return next;
    });
  };

  const handleToggleExistingImage = (index) => {
    setExistingImages((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], keep: !next[index].keep };
      return next;
    });
  };

  const triggerImageSelect = () => {
    fileInputRef.current?.click();
  };

  const handleSave = async () => {
    const requiredFields = [
      "name",
      "category",
      "city",
      "address",
      "description",
    ];
    const missingFields = requiredFields.filter((field) => !formData[field]);

    if (missingFields.length > 0) {
      alert(`Harap isi field: ${missingFields.join(", ")}`);
      return;
    }

    const keptImages = existingImages.filter((image) => image.keep && image.url);
    if (keptImages.length === 0 && selectedImages.length === 0) {
      alert("Please keep at least one existing image or upload a new one.");
      return;
    }

    const payload = new FormData();
    payload.append("name", formData.name);
    payload.append("city", formData.city);
    payload.append("address", formData.address);
    payload.append("category", formData.category);
    payload.append("description", formData.description);
    payload.append(
      "ticket_price",
      formData.ticket_price ? String(formData.ticket_price) : "0"
    );
    payload.append(
      "operational_hours",
      formData.operational_hours ? formData.operational_hours : ""
    );
    payload.append(
      "operational_days",
      formData.operational_days ? formData.operational_days : ""
    );
    payload.append(
      "facilities",
      formData.facilities.length ? formData.facilities.join(", ") : ""
    );

    keptImages.forEach((image) => payload.append("image_links", image.url));
    selectedImages.forEach(({ file }) => payload.append("images", file));

    try {
      await axiosInstance.put(`/destination/${id}`, payload, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      setIsEditing(false);
      alert("Berhasil menyimpan perubahan");
      window.location.reload();
    } catch (error) {
      console.error("Error saving destination:", error);
      alert(error.response?.data?.message || "Gagal menyimpan perubahan");
    }
  };
  const handleEditToggle = () => {
    setExistingImages((data?.images || []).map((img) => ({ url: img.url, keep: true })));
    setSelectedImages([]);
    setIsEditing(!isEditing);
  };

  if (!data) return <div>Loading...</div>;

  const latestReview =
    Array.isArray(data.reviews) && data.reviews.length > 0
      ? data.reviews[0]
      : null;
  const formattedAverageRating =
    typeof data.average_rating === "number" && !Number.isNaN(data.average_rating)
      ? data.average_rating.toFixed(1)
      : "–";
  const totalReviews =
    typeof data.review_count === "number" && !Number.isNaN(data.review_count)
      ? data.review_count
      : 0;
  const formatDate = (date) => {
    if (!date) return "-";
    try {
      return new Date(date).toLocaleString();
    } catch {
      return date;
    }
  };

  return (
    <div>
      <PlainCard
        className="py-2 mb-4"
        title="Detail Destination"
        description={isEditing ? "Edit Destination" : "View Destination"}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-3xl border border-gray-100 shadow-lg p-5">
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-sm font-medium">Average Rating</span>
            <FaStar className="text-yellow-400" size={18} />
          </div>
          <p className="text-4xl font-bold text-gray-900 mt-4">
            {formattedAverageRating}
          </p>
          <p className="text-xs text-gray-500 mt-2">
            Based on {totalReviews} {totalReviews === 1 ? "review" : "reviews"}
          </p>
        </div>
        <div className="bg-white rounded-3xl border border-gray-100 shadow-lg p-5">
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-sm font-medium">Total Reviews</span>
            <FaRegCommentDots className="text-sky-500" size={16} />
          </div>
          <p className="text-4xl font-bold text-gray-900 mt-4">
            {totalReviews}
          </p>
          <p className="text-xs text-gray-500 mt-2">
            Updated automatically from traveler submissions
          </p>
        </div>
        <div className="bg-white rounded-3xl border border-gray-100 shadow-lg p-5">
          <p className="text-sm font-medium text-gray-500 mb-3">
            Latest Review
          </p>
          {latestReview ? (
            <>
              <div className="flex items-center justify-between text-sm text-gray-700">
                <span className="font-semibold">
                  {latestReview.user?.first_name ||
                    latestReview.user?.username ||
                    "Traveler"}
                </span>
                <span className="text-xs text-gray-500">
                  {latestReview.created_at
                    ? new Date(latestReview.created_at).toLocaleDateString()
                    : "-"}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Rating {latestReview.rating}/5
              </p>
              {latestReview.comment ? (
                <p className="mt-3 text-sm text-gray-600 border-l-4 border-sky-500 pl-3">
                  {latestReview.comment}
                </p>
              ) : (
                <p className="mt-3 text-sm text-gray-500">
                  No comment was provided.
                </p>
              )}
            </>
          ) : (
            <p className="text-sm text-gray-500">
              There are no reviews for this destination yet.
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-5 my-5 bg-white rounded-3xl shadow-lg p-6">
        <div className="flex flex-col gap-6 w-1/2">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-700">
              Existing Images
            </h3>
            {existingImages.length === 0 ? (
              <p className="text-sm text-gray-500">No images available.</p>
            ) : (
              <div className="grid lg:grid-cols-1 md:grid-cols-2 grid-cols-2 gap-4">
                {existingImages.map((image, index) => (
                  <div
                    key={index}
                    className={`relative border rounded-lg overflow-hidden ${
                      isEditing && !image.keep ? "opacity-60" : ""
                    }`}
                  >
                    <img
                      src={image.url}
                      alt={`Destination image ${index + 1}`}
                      className="w-full h-48 object-cover"
                      onError={(e) => {
                        e.currentTarget.src = "/placeholder-image.png";
                      }}
                    />
                    {isEditing && (
                      <button
                        type="button"
                        onClick={() => handleToggleExistingImage(index)}
                        className="absolute top-2 right-2 bg-white/80 text-sky-600 rounded-full px-3 py-1 text-xs font-semibold shadow hover:bg-white"
                      >
                        {image.keep ? "Remove" : "Keep"}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
          {isEditing && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-700">
                New Uploads
              </h3>
              {selectedImages.length === 0 ? (
                <div className="border-dashed border-2 border-gray-300 rounded-lg h-48 flex items-center justify-center text-gray-500">
                  No new images selected
                </div>
              ) : (
                <div className="grid lg:grid-cols-1 md:grid-cols-2 grid-cols-2 gap-4">
                  {selectedImages.map((image, index) => (
                    <div
                      key={index}
                      className="relative border rounded-lg overflow-hidden"
                    >
                      <img
                        src={image.preview}
                        alt={`Uploaded ${index + 1}`}
                        className="w-full h-48 object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveUploadedImage(index)}
                        className="absolute top-2 right-2 bg-white/80 text-red-500 rounded-full px-3 py-1 text-xs font-semibold shadow hover:bg-white"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex items-center gap-4">
                <Button
                  type="button"
                  color="customBlue"
                  onClick={triggerImageSelect}
                  className="px-4"
                >
                  Upload Images
                </Button>
                <span className="text-sm text-gray-500">
                  Supported formats: JPG, JPEG, PNG, GIF (max 5 MB per file)
                </span>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleImageSelect}
              />
            </div>
          )}
        </div>

        <div className="w-full space-y-6">
          <div className="w-full flex md:flex-row flex-col gap-6">
            <LabelInput
              label="Destination Name"
              name="name"
              type="text"
              value={isEditing ? formData.name : data.name}
              onChange={isEditing ? handleInputChange : undefined}
              readOnly={!isEditing}
            />
          </div>

          <div className="w-full flex md:flex-row flex-col gap-6">
            <SelectInput
              label="Destination City"
              name="city"
              placeholder={data.city?.name}
              options={cities.map((city) => city.name)}
              onChange={handleInputChange}
              value={isEditing ? formData.city : data.city}
            />
            <SelectInput
              label="Category"
              name="category"
              placeholder={data.category}
              options={["Nature", "Culture & Historical", "Recreational"]}
              onChange={handleInputChange}
              value={isEditing ? formData.category : data.category}
              readOnly={!isEditing}
            />
          </div>
          <div className="w-full flex md:flex-row flex-col gap-6">
            <LabelInput
              label="Operating Days"
              name="operational_days"
              type="text"
              value={
                isEditing ? formData.operational_days : data.operational_days
              }
              onChange={isEditing ? handleInputChange : undefined}
              readOnly={!isEditing}
              placeholder="e.g., Monday - Sunday"
            />
            <LabelInput
              label="Operating Hours"
              name="operational_hours"
              type="text"
              value={
                isEditing ? formData.operational_hours : data.operational_hours
              }
              onChange={isEditing ? handleInputChange : undefined}
              readOnly={!isEditing}
              placeholder="e.g., 08:00 - 17:00"
            />
          </div>

          <div className="w-full flex md:flex-row flex-col gap-6">
            <LabelInput
              label="Destination Address"
              name="address"
              type="description"
              value={isEditing ? formData.address : data.address}
              onChange={isEditing ? handleInputChange : undefined}
              readOnly={!isEditing}
            />
            <LabelInput
              label="Destination Description"
              name="description"
              type="description"
              value={isEditing ? formData.description : data.description}
              onChange={isEditing ? handleInputChange : undefined}
              readOnly={!isEditing}
            />
          </div>

          <div className="w-full grid md:grid-cols-2 grid-cols-1 gap-6">
            <LabelInput
              label="Entrance Ticket Price"
              name="ticket_price"
              type="text"
              value={isEditing ? formData.ticket_price : data.ticket_price}
              onChange={isEditing ? handleInputChange : undefined}
              placeholder="Price in local currency"
            />
            <div>
              <h2 className="text-xl font-semibold mb-2">Facility</h2>
              <div className="grid md:grid-cols-2 grid-cols-1 gap-1">
                {availableFacilities.map((facility, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Checkbox
                      id={`facility-${index}`}
                      checked={formData.facilities.includes(facility)}
                      onChange={() => handleFacilityChange(facility)}
                    />
                    <Label htmlFor={`facility-${index}`} className="text-base">
                      {facility}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end items-center space-x-3 mb-4">
        {isEditing ? (
          <div className="flex flex-row gap-4">
            <Button
              color="failure"
              onClick={handleEditToggle}
              className="flex items-center justify-center px-4  text-base min-w-[100px]"
            >
              <FaTimes size={17} className="mr-1" /> Cancel
            </Button>
            <Button
              color="customBlue"
              onClick={handleSave}
              className="flex items-center justify-center px-4  text-base min-w-[100px]"
            >
              <FaSave size={17} className="mr-1" /> Save
            </Button>
          </div>
        ) : (
          <button
            onClick={handleEditToggle}
            className="flex items-center justify-center py-2 px-4 text-base min-w-[100px] border-2 border-sky-500 rounded-lg text-sky-600 hover:shadow-sky-300 hover:shadow-md "
          >
            <FaEdit size={17} className="mr-1" /> Edit
          </button>
        )}
        {!isEditing && (
          <>
            <Button
              color="failure"
              onClick={() => setIsDeleteModalOpen(true)}
              className="flex items-center justify-center py-2 px-4 text-base min-w-[100px]"
            >
              <FaTrashAlt size={17} className="mr-1" /> Delete
            </Button>
            <Button
              onClick={handleBack}
              className="flex items-center justify-center py-1 px-4 text-base min-w-[100px]"
              color="customBlue"
            >
              Back
            </Button>
          </>
        )}
      </div>

      <div className="bg-white rounded-3xl shadow-lg p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">
              Traveler Reviews
            </h2>
            <p className="text-sm text-gray-500">
              Showing every review message submitted for this destination
            </p>
          </div>
          <span className="text-xs font-semibold text-gray-500">
            {totalReviews} {totalReviews === 1 ? "review" : "reviews"}
          </span>
        </div>
        {data.reviews && data.reviews.length > 0 ? (
          <div className="space-y-4">
            {data.reviews.map((review) => (
              <div
                key={review.id}
                className="border border-gray-100 rounded-2xl p-4 shadow-sm"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      {review.user?.first_name ||
                        review.user?.username ||
                        "Traveler"}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatDate(review.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                    <FaStar className="text-yellow-400" />
                    <span>{review.rating}/5</span>
                  </div>
                </div>
                <p className="mt-3 text-sm text-gray-700 whitespace-pre-wrap">
                  {review.comment && review.comment.trim().length > 0
                    ? review.comment
                    : "No comment provided."}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">
            No reviews have been submitted yet.
          </p>
        )}
      </div>
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          if (isDeletingDestination) return;
          setIsDeleteModalOpen(false);
        }}
        onConfirm={handleDeleteDestination}
        description={`Are you sure you want to delete "${data?.name ?? "this destination"}"? This action cannot be undone.`}
        confirmText={isDeletingDestination ? "Deleting..." : "Yes, delete"}
        cancelText="Cancel"
      />
    </div>
  );
};

export default DetailDestination;
