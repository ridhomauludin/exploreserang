import React, { useState, useEffect } from "react";
import axiosInstance from "../../api/axiosInstance";
import { useNavigate } from "react-router-dom";
import PlainCard from "../../components/Admin/PlainCard";
import SelectInput from "../../components/Admin/SelectInput";
import LabelInput from "../../components/Admin/LabelInput";
import { Button } from "flowbite-react";

const AddContentPage = () => {
  const [formData, setFormData] = useState({
    destination_city: "",
    destinationId: "",
    link_images: [],
    video_contents: {
      title: "",
      url: "",
      description: "",
    },
  });

  const [cities, setCities] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [previews, setPreviews] = useState({
    images: [],
    video: "",
    isFile: false,
  });
  const [videoFile, setVideoFile] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const cityResponse = await axiosInstance.get("/city");
        setCities(cityResponse.data.cities || []);
      } catch (error) {
        console.error("Error fetching cities:", error);
      }
    };

    fetchInitialData();
  }, []);

  const fetchDestinationsByCity = async (cityName) => {
    if (!cityName) {
      setDestinations([]);
      return;
    }

    try {
      const response = await axiosInstance.get("/destination", {
        params: { city: cityName },
      });

      const fetchedDestinations = response.data.destinations || [];
      setDestinations(fetchedDestinations);
    } catch (error) {
      console.error("Error fetching destinations:", error);
      setDestinations([]);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (name === "destination_city") {
      setFormData((prev) => ({
        ...prev,
        destination_city: value,
        destinationId: "",
      }));

      fetchDestinationsByCity(value);
    } else if (name.startsWith("link_images")) {
      const index = parseInt(name.match(/\[(\d+)\]/)[1]);

      setFormData((prev) => {
        const newLinkImages = [...prev.link_images];
        newLinkImages[index] = value;
        return {
          ...prev,
          link_images: newLinkImages,
        };
      });

      setPreviews((prev) => {
        const newPreviews = [...prev.images];
        newPreviews[index] = value;
        return {
          ...prev,
          images: newPreviews,
        };
      });
    } else if (["title", "url", "description"].includes(name)) {
      setFormData((prev) => ({
        ...prev,
        video_contents: {
          ...prev.video_contents,
          [name]: value,
        },
      }));

      if (name === "url") {
        setVideoFile(null);
        setPreviews((prev) => ({
          ...prev,
          video: value,
          isFile: false,
        }));
      }
    } else if (name === "destinationId") {
      setFormData((prev) => ({
        ...prev,
        destinationId: value,
      }));
    }
  };

  const handleVideoFileChange = (e) => {
    const file = e.target.files?.[0];
    setVideoFile(file || null);
    setFormData((prev) => ({
      ...prev,
      video_contents: {
        ...prev.video_contents,
        url: "",
      },
    }));

    setPreviews((prev) => ({
      ...prev,
      video: file ? URL.createObjectURL(file) : "",
      isFile: Boolean(file),
    }));
  };

  const extractTikTokVideoId = (url) => {
    const patterns = [
      /\/video\/(\d+)/,
      /@[\w.]+\/video\/(\d+)/,
      /v\/(\d+)/,
      /tiktok\.com\/.*\/video\/(\d+)/,
    ];

    for (let pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }

    return null;
  };

  const getTikTokEmbedUrl = (url) => {
    if (url.includes("tiktok.com")) {
      const videoId = extractTikTokVideoId(url);
      return videoId ? `https://www.tiktok.com/embed/v2/${videoId}` : url;
    }
    return url;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.destinationId) {
      alert("Pilih destinasi terlebih dahulu");
      return;
    }

    if (!videoFile && !formData.video_contents.url.trim()) {
      alert("Upload video atau isi tautan video terlebih dahulu");
      return;
    }

    const payload = new FormData();
    payload.append("destinationID", parseInt(formData.destinationId, 10));
    payload.append("title", formData.video_contents.title);
    payload.append("description", formData.video_contents.description);

    if (videoFile) {
      payload.append("video_file", videoFile);
    } else if (formData.video_contents.url.trim()) {
      payload.append("video_url", formData.video_contents.url.trim());
    }

    try {
      await axiosInstance.post("/destination/assets", payload);
      navigate("/dashboard/content");
    } catch (error) {
      console.error(
        "Error adding content:",
        error.response?.data || error.message
      );
      alert(error.response?.data?.message || "Gagal menambahkan konten");
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <form onSubmit={handleSubmit}>
      <PlainCard
        className="py-2"
        title="Add Content"
        description="Add Content Details"
      />
      <div className="flex md:flex-row flex-col my-5 gap-5 bg-white rounded-3xl shadow-lg p-6 w-full">
        <div className="lg:w-2/5 w-full px-5">
          {previews.video && (
            <div className="border rounded-lg overflow-hidden shadow-md">
              {previews.isFile ? (
                <video
                  width="100%"
                  height="600"
                  src={previews.video}
                  controls
                  className="w-full h-[600px] object-cover bg-black"
                />
              ) : (
                <iframe
                  width="100%"
                  height="600"
                  src={getTikTokEmbedUrl(previews.video)}
                  title="Video Preview"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              )}
              <div className="p-3 bg-gray-100 text-center">
                <p className="text-sm text-gray-600 truncate">
                  {videoFile?.name ||
                    formData.video_contents.title ||
                    (previews.isFile ? "Uploaded video preview" : previews.video) ||
                    "Video Preview"}
                </p>
              </div>
            </div>
          )}
          {!previews.video && (
            <div className="border-2 border-dashed border-gray-300 rounded-lg h-[500px] flex items-center justify-center">
              <p className="text-gray-500">Video Preview</p>
            </div>
          )}
        </div>
        <div className="space-y-6 w-full px-4">
          <SelectInput
            label="Destination City"
            id="destination_city"
            name="destination_city"
            placeholder="Select Destination City"
            options={cities.map((city) => city.name)}
            onChange={handleInputChange}
            value={formData.destination_city}
          />
          <SelectInput
            label="Destination"
            id="destinationId"
            name="destinationId"
            placeholder="Select Destination"
            options={destinations?.map((dest) => ({
              value: dest.id,
              label: dest.name,
            }))}
            onChange={handleInputChange}
            value={formData.destinationId}
            disabled={!formData.destination_city}
          />
          <LabelInput
            label="Video Title"
            name="title"
            type="text"
            value={formData.video_contents.title}
            onChange={handleInputChange}
          />
          <LabelInput
            label="Video Description"
            name="description"
            type="text"
            value={formData.video_contents.description}
            onChange={handleInputChange}
          />
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Upload Video (mp4/mov/webm)
            </label>
            <input
              type="file"
              accept="video/*"
              onChange={handleVideoFileChange}
              className="block w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-sky-50 file:text-sky-700 hover:file:bg-sky-100"
            />
            <p className="text-xs text-gray-500">
              Upload video to host it directly, or provide a link below to embed.
            </p>
          </div>
          <LabelInput
            label="Link Content (Video URL)"
            name="url"
            type="text"
            value={formData.video_contents.url}
            onChange={handleInputChange}
            required={false}
          />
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

export default AddContentPage;
