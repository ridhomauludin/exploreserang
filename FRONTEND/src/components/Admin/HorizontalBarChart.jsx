import React, { useEffect, useState } from "react";
import Chart from "react-apexcharts";
import axiosInstance from "../../api/axiosInstance";

const HorizontalBarChart = () => {
  const [data, setData] = useState({
    categories: [],
    values: [],
  });
  const [loading, setLoading] = useState(true);

  // Fetch data from backend
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await axiosInstance.get("/dashboard/count-data");

        // Extract data from destinationCategories
        if (response.data?.data?.destinationCategories) {
          const destinationCategories = response.data.data.destinationCategories;

          // Define the order we want to display categories
          const categoryOrder = ["Nature", "Culture & Historical", "Recreational"];
          
          const categories = [];
          const values = [];
          
          // Process categories in the defined order
          categoryOrder.forEach((cat) => {
            // Check for exact match or partial match
            const matchingKey = Object.keys(destinationCategories).find(
              (key) => key.toLowerCase() === cat.toLowerCase() || 
                       key.toLowerCase().includes(cat.toLowerCase().split(" ")[0])
            );
            
            if (matchingKey) {
              categories.push(cat);
              values.push(destinationCategories[matchingKey] || 0);
            } else {
              categories.push(cat);
              values.push(0);
            }
          });

          setData({ categories, values });
        } else {
          // Set default categories if no data
          setData({
            categories: ["Nature", "Culture & Historical", "Recreational"],
            values: [0, 0, 0],
          });
        }
      } catch (error) {
        console.error("Error fetching category data:", error);
        setData({
          categories: ["Nature", "Culture & Historical", "Recreational"],
          values: [0, 0, 0],
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const options = {
    chart: {
      type: "bar",
      height: 180,
      toolbar: {
        show: false,
      },
    },
    plotOptions: {
      bar: {
        horizontal: true,
        barHeight: "60%",
        borderRadius: 4,
        distributed: true,
      },
    },
    dataLabels: {
      enabled: true,
      formatter: (val) => val,
      style: {
        fontSize: "12px",
        colors: ["#fff"],
      },
    },
    xaxis: {
      categories: data.categories,
      labels: {
        style: {
          fontFamily: "Inter, sans-serif",
          fontSize: "12px",
          colors: "#6b7280",
        },
      },
    },
    yaxis: {
      labels: {
        style: {
          fontFamily: "Inter, sans-serif",
          fontSize: "12px",
          colors: "#374151",
        },
      },
    },
    grid: {
      show: true,
      strokeDashArray: 4,
      borderColor: "#e5e7eb",
    },
    fill: {
      opacity: 1,
    },
    legend: {
      show: false,
    },
    tooltip: {
      enabled: true,
      y: {
        formatter: (val) => `${val} destinations`,
      },
    },
    colors: ["#10B981", "#0EA5E9", "#8B5CF6"],
  };

  const series = [
    {
      name: "Destinations",
      data: data.values,
    },
  ];

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-lg my-5">
        <h2 className="text-lg font-semibold mb-4">Destination Category</h2>
        <div className="h-[180px] flex items-center justify-center">
          <div className="animate-pulse text-gray-400">Loading chart...</div>
        </div>
      </div>
    );
  }

  const totalDestinations = data.values.reduce((sum, val) => sum + val, 0);

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg my-5">
      {/* Title */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Destination Category</h2>
        <span className="text-sm text-gray-500">Total: {totalDestinations}</span>
      </div>

      {/* Category Stats */}
      <div className="flex flex-wrap gap-4 mb-4">
        {data.categories.map((category, index) => (
          <div 
            key={index} 
            className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg"
          >
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: options.colors[index] }}
            />
            <span className="text-sm text-gray-600">{category}</span>
            <span className="text-sm font-semibold text-gray-800">{data.values[index]}</span>
          </div>
        ))}
      </div>

      {/* Chart */}
      <Chart options={options} series={series} type="bar" height={180} />
    </div>
  );
};

export default HorizontalBarChart;
