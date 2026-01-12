import React, { useEffect, useState, useRef } from "react";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi";
import axiosInstance from "../../../api/axiosInstance";

const apiBase =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") ||
  "https://www.tripwise.my.id";

const toAbsoluteMediaUrl = (url) => {
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;
  return `${apiBase}/${url.replace(/^\/+/, "")}`;
};

const buildYoutubeEmbed = (url) => {
  if (!url) return null;
  if (url.includes("youtube.com/embed")) return url;

  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/i,
    /youtube\.com\/shorts\/([\w-]{11})/i,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match?.[1]) {
      return `https://www.youtube.com/embed/${match[1]}`;
    }
  }

  return url;
};

const extractTikTokVideoId = (url) => {
  if (!url) return null;

  const candidates = [url, decodeURIComponent(url)];

  for (const candidate of candidates) {
    const patterns = [
      /\/video\/(\d+)/,
      /@[\w.]+\/video\/(\d+)/,
      /tiktok\.com\/.*\/video\/(\d+)/,
      /v\/(\d+)/,
    ];

    for (const pattern of patterns) {
      const match = candidate.match(pattern);
      if (match?.[1]) return match[1];
    }
  }

  return null;
};

const buildTikTokEmbed = (url) => {
  if (!url) return null;
  if (url.includes("tiktok.com/embed")) return url;

  const videoId = extractTikTokVideoId(url);
  return videoId ? `https://www.tiktok.com/embed/v2/${videoId}` : url;
};

const isYoutubeUrl = (url) =>
  typeof url === "string" &&
  (url.includes("youtube.com") || url.includes("youtu.be"));

const isTikTokUrl = (url) =>
  typeof url === "string" &&
  (url.includes("tiktok.com") || url.includes("tiktokcdn.com"));

const resolveVideoUrl = (rawUrl) => {
  const normalizedUrl = toAbsoluteMediaUrl(rawUrl);
  if (!normalizedUrl) return null;
  if (isYoutubeUrl(normalizedUrl) || normalizedUrl.includes("youtube.com/embed")) {
    return buildYoutubeEmbed(normalizedUrl);
  }
  if (isTikTokUrl(normalizedUrl) || normalizedUrl.includes("tiktok.com/embed")) {
    return buildTikTokEmbed(normalizedUrl);
  }
  return normalizedUrl;
};

const VideoCard = ({ videoData, destinationName }) => {
  const [aspectRatio, setAspectRatio] = useState(null);
  const rawUrl = videoData?.url;
  const resolvedUrl = resolveVideoUrl(rawUrl);
  const shouldUseIframe =
    resolvedUrl && (isYoutubeUrl(resolvedUrl) || isTikTokUrl(resolvedUrl));

  const finalSrc =
    shouldUseIframe && isYoutubeUrl(resolvedUrl)
      ? `${resolvedUrl}${resolvedUrl.includes("?") ? "&" : "?"}rel=0`
      : resolvedUrl;

  const isVertical =
    typeof videoData?.orientation === "string"
      ? videoData.orientation.toLowerCase() === "vertical"
      : rawUrl && (rawUrl.includes("shorts/") || rawUrl.includes("tiktok"));

  const cardWidth = isVertical ? "w-[180px] sm:w-[220px]" : "w-[280px] sm:w-[340px]";
  const fallbackAspect = aspectRatio || (isVertical ? "9 / 16" : "16 / 9");

  return (
    <div className={`${cardWidth} flex-shrink-0 rounded-2xl overflow-hidden bg-black shadow-lg`}>
      <div className="relative w-full" style={{ aspectRatio: fallbackAspect }}>
        {resolvedUrl ? (
          shouldUseIframe ? (
            <iframe
              src={`${finalSrc}${finalSrc.includes("?") ? "&" : "?"}autoplay=0&mute=1`}
              className="absolute inset-0 w-full h-full"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title={videoData.title || destinationName}
            ></iframe>
          ) : (
            <video
              src={resolvedUrl}
              className="absolute inset-0 w-full h-full object-cover"
              controls
              muted
              loop
              onLoadedMetadata={(e) => {
                const { videoWidth, videoHeight } = e.target;
                if (videoWidth > 0 && videoHeight > 0) {
                  setAspectRatio(`${videoWidth} / ${videoHeight}`);
                }
              }}
            />
          )
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-white">
            Video unavailable
          </div>
        )}
      </div>
      <div className="p-3 bg-gray-900">
        <p className="text-white text-sm font-medium truncate">
          {videoData.title || destinationName}
        </p>
        {destinationName && videoData.title && (
          <p className="text-gray-400 text-xs truncate mt-1">{destinationName}</p>
        )}
      </div>
    </div>
  );
};

const SkeletonVideoCard = () => (
  <div className="w-[280px] sm:w-[340px] flex-shrink-0 rounded-2xl overflow-hidden bg-gray-200 animate-pulse">
    <div className="aspect-video bg-gray-300"></div>
    <div className="p-3 bg-gray-200">
      <div className="h-4 bg-gray-300 rounded w-3/4"></div>
    </div>
  </div>
);

const VideoContent = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const scrollContainerRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  useEffect(() => {
    const fetchVideoContent = async () => {
      setLoading(true);
      try {
        const response = await axiosInstance.get("/destination");
        const destinations = response.data.destinations || [];

        // Extract all video content from destinations
        const allVideos = [];
        destinations.forEach((destination) => {
          if (destination.video_contents && destination.video_contents.length > 0) {
            destination.video_contents.forEach((video) => {
              allVideos.push({
                ...video,
                destinationName: destination.name,
                destinationId: destination.id,
              });
            });
          }
        });

        setVideos(allVideos);
        setError(null);
      } catch (err) {
        console.error("Error fetching video content:", err);
        setError("Failed to load video content.");
      } finally {
        setLoading(false);
      }
    };

    fetchVideoContent();
  }, []);

  const checkScrollability = () => {
    const container = scrollContainerRef.current;
    if (container) {
      setCanScrollLeft(container.scrollLeft > 0);
      setCanScrollRight(
        container.scrollLeft < container.scrollWidth - container.clientWidth - 10
      );
    }
  };

  const scroll = (direction) => {
    const container = scrollContainerRef.current;
    if (container) {
      const scrollAmount = 360;
      container.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
      setTimeout(checkScrollability, 300);
    }
  };

  let content;
  if (loading) {
    content = (
      <div className="flex gap-4 overflow-x-auto pb-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <SkeletonVideoCard key={index} />
        ))}
      </div>
    );
  } else if (error) {
    content = <p className="text-sm text-red-500 text-center">{error}</p>;
  } else if (videos.length === 0) {
    content = (
      <p className="text-sm text-gray-600">
        Video content will appear here once available.
      </p>
    );
  } else {
    content = (
      <div className="relative">
        {videos.length > 3 && (
          <>
            <button
              onClick={() => scroll("left")}
              disabled={!canScrollLeft}
              className={`absolute top-1/2 -translate-y-1/2 -left-4 z-10 p-2 rounded-full bg-white shadow-lg border border-gray-200 transition-all ${
                canScrollLeft
                  ? "hover:bg-sky-100 hover:border-sky-500 text-gray-700"
                  : "text-gray-300 cursor-not-allowed opacity-50"
              }`}
              aria-label="Scroll left"
            >
              <HiChevronLeft size={24} />
            </button>
            <button
              onClick={() => scroll("right")}
              disabled={!canScrollRight}
              className={`absolute top-1/2 -translate-y-1/2 -right-4 z-10 p-2 rounded-full bg-white shadow-lg border border-gray-200 transition-all ${
                canScrollRight
                  ? "hover:bg-sky-100 hover:border-sky-500 text-gray-700"
                  : "text-gray-300 cursor-not-allowed opacity-50"
              }`}
              aria-label="Scroll right"
            >
              <HiChevronRight size={24} />
            </button>
          </>
        )}
        <div
          ref={scrollContainerRef}
          onScroll={checkScrollability}
          className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {videos.map((video, index) => (
            <VideoCard
              key={video.id || index}
              videoData={video}
              destinationName={video.destinationName}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <section className="py-10">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">Video Content</h2>
          <p className="text-sm text-gray-500">
            Nikmati konten video wisata dari berbagai destinasi.
          </p>
        </div>
      </div>
      {content}
    </section>
  );
};

export default VideoContent;

