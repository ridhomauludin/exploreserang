import React from "react";
import HeroSection from "../../components/User/HomePage/HeroSection";
import ForYouDestinations from "../../components/User/HomePage/ForYouDestinations";
import NearByDestinations from "../../components/User/HomePage/NearBy";
import VideoContent from "../../components/User/HomePage/VideoContent";

export default function HomePage() {
  return (
    <div className="mx-auto my-10 font-poppins">
      <HeroSection />
      <ForYouDestinations />
      <NearByDestinations />
      <VideoContent />
    </div>
  );
}
