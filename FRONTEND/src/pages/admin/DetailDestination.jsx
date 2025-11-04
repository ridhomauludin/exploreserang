import { useParams } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { Checkbox, Label } from "flowbite-react";
import { useNavigate } from "react-router-dom";

import PlainCard from "../../components/Admin/PlainCard";
import LabelInput from "../../components/Admin/LabelInput";
import SelectInput from "../../components/Admin/SelectInput";
import { Button } from "flowbite-react";
import { FaTimes, FaEdit, FaSave, FaPlus } from "react-icons/fa";
import axiosInstance from "../../api/axiosInstance";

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
    address: "",
    description: "",
    ticket_price: "",
    facilities: [],
  });
  const [existingImages, setExistingImages] = useState([]);
  const [selectedImages, setSelectedImages] = useState([]);
  const fileInputRef = useRef(null);

  const handleBack = () => {
    navigate(-1);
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

  return (
    <div>
      <PlainCard
        className="py-2 mb-4"
        title="Detail Destination"
        description={isEditing ? "Edit Destination" : "View Destination"}
      />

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
            <LabelInput
              label="Category"
              name="category"
              type="text"
              value={isEditing ? formData.category : data.category}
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
          <Button
            onClick={handleBack}
            className="flex items-center justify-center py-1 px-4 text-base min-w-[100px]"
            color="customBlue"
          >
            Back
          </Button>
        )}
      </div>
    </div>
  );
};

export default DetailDestination;
