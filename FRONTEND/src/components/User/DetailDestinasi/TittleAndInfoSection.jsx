import React from "react";
import { HiLocationMarker, HiClock, HiCurrencyDollar, HiCalendar } from "react-icons/hi";

const TitleAndInfoSection = ({ destination }) => {
  // Format ticket price - handle both string and number formats
  const formatTicketPrice = (price) => {
    if (!price || price === "0" || price === 0) return "Free";
    
    // If it's already a string with a range (e.g., "15000 - 35000"), format each number
    if (typeof price === "string" && price.includes("-")) {
      const parts = price.split("-").map((p) => p.trim());
      const formatted = parts.map((p) => {
        const num = parseInt(p.replace(/\D/g, ""), 10);
        if (isNaN(num)) return p;
        return new Intl.NumberFormat("id-ID").format(num);
      });
      return `Rp ${formatted.join(" - ")}`;
    }
    
    // If it's a single number or string number
    const num = typeof price === "string" ? parseInt(price.replace(/\D/g, ""), 10) : price;
    if (isNaN(num)) return price;
    
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(num);
  };

  return (
    <div className="mt-6">
      <h1 className="text-3xl font-bold text-sky-800">{destination.name}</h1>
      <div className="flex items-center text-gray-800 mt-2">
        <HiLocationMarker size={24} className="mr-2 flex-shrink-0" />
        <p className="w-full truncate">{destination.address}</p>
      </div>

      {destination.operational_days && (
        <div className="flex items-center mt-2 text-gray-800">
          <HiCalendar size={24} className="mr-2 flex-shrink-0" />
          <p>{destination.operational_days}</p>
        </div>
      )}

      <div className="flex items-center mt-2 text-gray-800">
        <HiClock size={24} className="mr-2 flex-shrink-0" />
        <p>{destination.operational_hours || "Hours not specified"}</p>
      </div>

      <div className="flex items-center mt-2 text-gray-800">
        <HiCurrencyDollar size={24} className="mr-2 flex-shrink-0" />
        <p>{formatTicketPrice(destination.ticket_price)}</p>
      </div>
    </div>
  );
};

export default TitleAndInfoSection;
