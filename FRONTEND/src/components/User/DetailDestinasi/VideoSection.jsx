import React from "react";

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
  if (!rawUrl) return null;
  if (isYoutubeUrl(rawUrl) || rawUrl.includes("youtube.com/embed")) {
    return buildYoutubeEmbed(rawUrl);
  }
  if (isTikTokUrl(rawUrl) || rawUrl.includes("tiktok.com/embed")) {
    return buildTikTokEmbed(rawUrl);
  }
  return rawUrl;
};

const VideoCard = ({ videoData, index }) => {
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

  const wrapperClasses = isVertical
    ? "mx-auto max-w-[320px] sm:max-w-sm md:max-w-md w-full"
    : "w-full";

  const aspectClasses = isVertical ? "aspect-[9/16]" : "aspect-video";

  return (
    <div
      key={`${videoData.id || index}-${videoData.title}`}
      className={`${wrapperClasses} rounded-2xl overflow-hidden bg-black`}
    >
      <div className={`relative w-full ${aspectClasses}`}>
        {resolvedUrl ? (
          shouldUseIframe ? (
              <iframe
                src={`${finalSrc}${finalSrc.includes("?") ? "&" : "?"}autoplay=1&mute=1`}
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
                autoPlay
                muted
                loop
              />
          )
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-white">
            Video unavailable
          </div>
        )}
      </div>
    </div>
  );
};

const VideoSection = ({ videos }) => {
  return (
    <section className="mt-6">
      <h4 className="font-semibold text-gray-800 mb-4 text-2xl">
        A Visual Escape
      </h4>
      {!videos || videos.length === 0 ? (
        <p className="text-gray-500">No videos available.</p>
      ) : (
        <div className="space-y-6">
          {videos.map((videoData, index) => (
            <VideoCard
              key={videoData.id || `${index}-${videoData.title}`}
              videoData={videoData}
              index={index}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default VideoSection;
