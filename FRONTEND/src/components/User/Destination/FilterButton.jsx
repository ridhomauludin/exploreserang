import React, { useState } from "react";
import { FaFilter, FaCheck } from "react-icons/fa";

const FilterButton = ({ onFilter, selectedCategory }) => {
  const [isOpen, setIsOpen] = useState(false);

  const togglePopup = () => setIsOpen(!isOpen);
  const closePopup = () => setIsOpen(false);

  const handleFilter = (categoryValue) => {
    onFilter(categoryValue); // Kirim value ke parent
    setIsOpen(false); // Tutup pop-up
  };

  // Array objek dengan label dan value
  const filterCategories = [
    { label: "No Filter", value: "" },
    { label: "Nature", value: "Nature" },
    { label: "Culture & Historical", value: "Culture & Historical" },
    { label: "Recreational", value: "Recreational" },
  ];

  const hasActiveFilter = selectedCategory && selectedCategory !== "";

  return (
    <div className="relative">
      <button
        onClick={togglePopup}
        className={`relative py-3 px-3 md:py-3 md:px-3 rounded-md flex items-center justify-center ${
          hasActiveFilter ? "bg-sky-600 ring-2 ring-sky-300" : "bg-sky-500"
        }`}
      >
        <FaFilter className="text-sm md:text-base text-white" />
        {hasActiveFilter && (
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full"></span>
        )}
      </button>

      {/* Overlay untuk menutup popup */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black opacity-50 z-40"
          onClick={closePopup}
        ></div>
      )}

      {/* Pop-up Filter */}
      {isOpen && (
        <div className="absolute left-0 mt-2 w-56 bg-white shadow-lg rounded-md z-50">
          <div className="py-2">
            <p className="px-4 py-1 text-xs font-semibold text-gray-500 uppercase">Filter by Category</p>
            {/* Mapping data filter */}
            {filterCategories.map((category) => (
              <button
                key={category.value}
                className={`w-full px-4 py-2 text-left flex items-center justify-between hover:bg-sky-100 cursor-pointer ${
                  selectedCategory === category.value ? "bg-sky-50 text-sky-600" : ""
                }`}
                onClick={() => handleFilter(category.value)}
              >
                <span>{category.label}</span>
                {selectedCategory === category.value && (
                  <FaCheck className="text-sky-600 text-sm" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default FilterButton;
