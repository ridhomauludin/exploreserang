import React, { useState } from "react";

const DescriptionSection = ({ description }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // Check if description is long enough to need truncation (roughly 3 lines)
  const shouldTruncate = description && description.length > 250;

  return (
    <div className="mt-6">
      <h4 className="font-semibold text-lg text-gray-700">
        Explore the Beauty
      </h4>
      <div className="mt-2">
        <p
          className={`text-gray-600 leading-relaxed ${
            !isExpanded && shouldTruncate ? "line-clamp-3" : ""
          }`}
        >
          {description}
        </p>
        {shouldTruncate && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="mt-2 text-sky-600 hover:text-sky-700 font-medium text-sm transition-colors"
          >
            {isExpanded ? "Show Less" : "Read More"}
          </button>
        )}
      </div>
    </div>
  );
};

export default DescriptionSection;
