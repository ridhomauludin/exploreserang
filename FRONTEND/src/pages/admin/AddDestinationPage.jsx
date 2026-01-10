import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Checkbox, Label, Button } from "flowbite-react";
import axiosInstance from "../../api/axiosInstance";
import PlainCard from "../../components/Admin/PlainCard";
import LabelInput from "../../components/Admin/LabelInput";
import SelectInput from "../../components/Admin/SelectInput";

const AddDestinationPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    city: "",
    address: "",
    operational_hours: "",
    operational_days: "",
    ticket_price: "",
    category: "",
    description: "",
    facilities: [],
  });
  const [selectedImages, setSelectedImages] = useState([]);
  const fileInputRef = useRef(null);

  const [city, setCity] = useState([]);

  useEffect(() => {
    const fetchCity = async () => {
      try {
        const response = await axiosInstance.get("/city");
        setCity(response.data.cities || []);
      } catch (error) {
        console.error("Error fetching cities:", error);
      }
    };
    fetchCity();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFacilityChange = (facility) => {
    setFormData((prev) => ({
      ...prev,
      facilities: prev.facilities.includes(facility)
        ? prev.facilities.filter((f) => f !== facility)
        : [...prev.facilities, facility],
    }));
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

  const triggerImageSelect = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const requiredFields = ["name", "address", "category", "description", "city"];
    const missingFields = requiredFields.filter((field) => !formData[field]);

    if (missingFields.length > 0) {
      alert(`Harap isi field wajib: ${missingFields.join(", ")}`);
      return;
    }

    if (selectedImages.length === 0) {
      alert("Please upload at least one destination image.");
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
    selectedImages.forEach(({ file }) => {
      payload.append("images", file);
    });

    try {
      await axiosInstance.post("/destination", payload, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      navigate("/dashboard/destination");
    } catch (error) {
      console.error("Submission error", error.response?.data || error.message);
      alert(error.response?.data?.message || "Gagal menambahkan destinasi");
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  const availableFacilities = [
    "Toilets",
    "Parking Area",
    "Dining Area",
    "Information Center",
  ];

  return (
    <form onSubmit={handleSubmit}>
      <PlainCard
        className="py-2"
        title="Add Destination"
        description="Add Destination Details"
      />
      <div className="flex flex-col md:flex-row gap-5 my-5 bg-white rounded-3xl shadow-lg p-6">
        <div className="flex flex-col gap-6 w-1/2">
          <div className="grid lg:grid-cols-1 md:grid-cols-2 grid-cols-3 gap-6">
            {selectedImages.length === 0 && (
              <div className="border-dashed border-2 border-gray-300 rounded-lg h-48 flex items-center justify-center text-gray-500">
                No images selected
              </div>
            )}
            {selectedImages.map((image, index) => (
              <div
                key={index}
                className="relative border rounded-lg overflow-hidden group"
              >
                <img
                  src={image.preview}
                  alt={`Uploaded ${index + 1}`}
                  className="w-full h-48 object-cover"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveUploadedImage(index)}
                  className="absolute top-2 right-2 bg-white/80 text-red-500 rounded-full p-2 shadow hover:bg-white"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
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
        <div className="w-full space-y-6">
          <div className="w-full flex md:flex-row flex-col gap-6">
            <LabelInput
              label="Destination Name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleInputChange}
            />
          </div>
          <div className="w-full flex md:flex-row flex-col gap-6">
            <SelectInput
              label="Destination City"
              id="city"
              name="city"
              placeholder="Select Destination City"
              options={city.map((city) => city.name)}
              onChange={handleInputChange}
              value={formData.city}
            />
            <SelectInput
              label="Category"
              id="category"
              name="category"
              placeholder="Select Category"
              options={["Nature", "Culture & Historical", "Recreational"]}
              onChange={handleInputChange}
              value={formData.category}
            />
          </div>
          <div className="w-full flex md:flex-row flex-col gap-6">
            <LabelInput
              label="Operating Days"
              name="operational_days"
              type="text"
              value={formData.operational_days}
              onChange={handleInputChange}
              placeholder="e.g., Monday - Sunday"
            />
            <LabelInput
              label="Operating Hours"
              name="operational_hours"
              type="text"
              value={formData.operational_hours}
              onChange={handleInputChange}
              placeholder="e.g., 08:00 - 17:00"
            />
          </div>
          <div className="w-full flex md:flex-row flex-col gap-6">
            <LabelInput
              label="Destination Address"
              name="address"
              type="description"
              value={formData.address}
              onChange={handleInputChange}
            />
            <LabelInput
              label="Destination Description"
              name="description"
              type="description"
              value={formData.description}
              onChange={handleInputChange}
            />
          </div>
          <div className="w-full grid md:grid-cols-2 grid-cols-1 gap-6">
            <LabelInput
              label="Entrance Ticket Price"
              name="ticket_price"
              type="text"
              value={formData.ticket_price}
              onChange={handleInputChange}
              placeholder="e.g., 15000 or 15000 - 35000"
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
      <div className="flex justify-end space-x-4">
        <Button color="gray" onClick={handleBack}>
          Back
        </Button>
        <Button type="submit" color="customBlue">
          Save
        </Button>
      </div>
    </form>
  );
};

export default AddDestinationPage;
