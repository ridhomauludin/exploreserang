import React from "react";
import HeroSection from "../../components/User/HomePage/HeroSection";
import ForYouDestinations from "../../components/User/HomePage/ForYouDestinations";
import NearByDestinations from "../../components/User/HomePage/NearBy";
import PopularDestinations from "../../components/User/HomePage/PopularDestinations";

export default function HomePage() {
  return (
    <div className="mx-auto my-10 font-poppins">
      <HeroSection />
      <ForYouDestinations />
      <NearByDestinations />
      <PopularDestinations />
    </div>
  );
}
