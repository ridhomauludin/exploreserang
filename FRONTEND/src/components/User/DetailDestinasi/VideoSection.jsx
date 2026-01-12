import React, { useRef, useState } from "react";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi";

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

  const extractQueryItemId = (value) => {
    const key = "item_id=";
    const index = value.indexOf(key);
    if (index === -1) return null;
    const start = index + key.length;
    let end = value.indexOf("&", start);
    if (end === -1) end = value.length;
    return value.slice(start, end).replace(/[^0-9]/g, "");
  };

  for (const candidate of candidates) {
    const itemId = extractQueryItemId(candidate);
    if (itemId) return itemId;
  }

  try {
    const parsed = new URL(url);
    const itemId = parsed.searchParams.get("item_id");
    if (itemId) return itemId;
  } catch {
    // ignore invalid URLs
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
  const normalized = toAbsoluteMediaUrl(rawUrl);
  if (!normalized) return null;
  if (!rawUrl) return null;
  if (isYoutubeUrl(normalized) || normalized.includes("youtube.com/embed")) {
    return buildYoutubeEmbed(normalized);
  }
  if (isTikTokUrl(normalized) || normalized.includes("tiktok.com/embed")) {
    return buildTikTokEmbed(normalized);
  }
  return normalized;
};

const VideoCard = ({ videoData, index, onExpand }) => {
  const [aspectRatio, setAspectRatio] = useState(null);
  const rawUrl = videoData?.video ?? videoData?.url;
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
      : videoData?.isShort === true ||
        (rawUrl && (rawUrl.includes("shorts/") || rawUrl.includes("tiktok")));

  // Fixed width for horizontal scrolling - smaller for vertical videos
  const cardWidth = isVertical ? "w-[200px] sm:w-[240px]" : "w-[320px] sm:w-[400px] md:w-[480px]";
  const fallbackAspect = aspectRatio || (isVertical ? "9 / 16" : "16 / 9");

  return (
    <div
      key={`${videoData.id || index}-${videoData.title}`}
      className={`${cardWidth} flex-shrink-0 rounded-2xl overflow-hidden bg-black cursor-pointer`}
      onClick={() => onExpand?.(videoData)}
    >
      <div className="relative w-full" style={{ aspectRatio: fallbackAspect }}>
        {resolvedUrl ? (
          shouldUseIframe ? (
            <iframe
              src={`${finalSrc}${finalSrc.includes("?") ? "&" : "?"}autoplay=0&mute=1`}
              className="absolute inset-0 w-full h-full"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title={videoData.title || `Destination video ${index + 1}`}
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
      {videoData.title && (
        <div className="p-2 bg-gray-900">
          <p className="text-white text-sm truncate">{videoData.title}</p>
        </div>
      )}
    </div>
  );
};

const VideoSection = ({ videos }) => {
  const scrollContainerRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [expandedVideo, setExpandedVideo] = useState(null);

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
      const scrollAmount = 400;
      container.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
      setTimeout(checkScrollability, 300);
    }
  };

  return (
    <section className="mt-6">
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-semibold text-gray-800 text-2xl">
          A Visual Escape
        </h4>
        {videos && videos.length > 1 && (
          <div className="flex gap-2">
            <button
              onClick={() => scroll("left")}
              disabled={!canScrollLeft}
              className={`p-2 rounded-full border border-gray-300 transition-colors ${
                canScrollLeft
                  ? "hover:bg-sky-100 hover:border-sky-500 text-gray-700"
                  : "text-gray-300 cursor-not-allowed"
              }`}
              aria-label="Scroll left"
            >
              <HiChevronLeft size={20} />
            </button>
            <button
              onClick={() => scroll("right")}
              disabled={!canScrollRight}
              className={`p-2 rounded-full border border-gray-300 transition-colors ${
                canScrollRight
                  ? "hover:bg-sky-100 hover:border-sky-500 text-gray-700"
                  : "text-gray-300 cursor-not-allowed"
              }`}
              aria-label="Scroll right"
            >
              <HiChevronRight size={20} />
            </button>
          </div>
        )}
      </div>
      {!videos || videos.length === 0 ? (
        <p className="text-gray-500">No videos available.</p>
      ) : (
        <div
          ref={scrollContainerRef}
          onScroll={checkScrollability}
          className="flex gap-4 overflow-x-auto scrollbar-hide pb-2"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {videos.map((videoData, index) => (
            <VideoCard
              key={videoData.id || `${index}-${videoData.title}`}
              videoData={videoData}
              index={index}
              onExpand={(video) => setExpandedVideo(video)}
            />
          ))}
        </div>
      )}
      {expandedVideo && (
        <ExpandedVideoModal
          video={expandedVideo}
          onClose={() => setExpandedVideo(null)}
        />
      )}
    </section>
  );
};

const ExpandedVideoModal = ({ video, onClose }) => {
  const [aspectRatio, setAspectRatio] = useState(null);
  if (!video) return null;

  const rawUrl = video?.video ?? video?.url;
  const resolvedUrl = resolveVideoUrl(rawUrl);
  const shouldUseIframe =
    resolvedUrl && (isYoutubeUrl(resolvedUrl) || isTikTokUrl(resolvedUrl));

  const finalSrc =
    shouldUseIframe && isYoutubeUrl(resolvedUrl)
      ? `${resolvedUrl}${resolvedUrl.includes("?") ? "&" : "?"}rel=0`
      : resolvedUrl;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center px-4">
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-white bg-white/20 hover:bg-white/30 rounded-full w-10 h-10 flex items-center justify-center text-2xl"
        aria-label="Close video"
      >
        ×
      </button>
      <div className="w-full max-w-4xl" style={{ maxHeight: "85vh" }}>
        <div
          className="relative w-full rounded-2xl overflow-hidden bg-black"
          style={{
            aspectRatio: aspectRatio || "16 / 9",
            maxHeight: "80vh",
            maxWidth: "90vw",
          }}
        >
          {resolvedUrl ? (
            shouldUseIframe ? (
              <iframe
                src={`${finalSrc}${finalSrc.includes("?") ? "&" : "?"}autoplay=1&mute=0`}
                className="absolute inset-0 w-full h-full"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                title={video.title || "Destination video"}
              ></iframe>
            ) : (
              <video
                src={resolvedUrl}
                className="absolute inset-0 w-full h-full object-contain"
                controls
                autoPlay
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
        {video.title && (
          <p className="text-white mt-3 text-center text-lg">{video.title}</p>
        )}
      </div>
    </div>
  );
};

export default VideoSection;
