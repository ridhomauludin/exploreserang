import React, { useEffect, useState } from 'react';
import ReactApexChart from 'react-apexcharts';
import axiosInstance from '../../api/axiosInstance';

const SingleBarChart = () => {
  const [series, setSeries] = useState([{ name: 'Users', data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const chartOptions = {
    chart: {
      type: 'bar',
      height: 300,
      toolbar: {
        show: false,
      },
      zoom: {
        enabled: false,
      },
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: '40%',
        borderRadius: 4,
      },
    },
    legend: {
      show: false,
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      show: true,
      width: 2,
      colors: ['transparent'],
    },
    colors: ['#0EA5E9'],
    xaxis: {
      categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      axisBorder: {
        show: false,
      },
      axisTicks: {
        show: false,
      },
      labels: {
        style: {
          colors: '#9ca3af',
          fontSize: '12px',
          fontFamily: 'Inter, ui-sans-serif',
          fontWeight: 400,
        },
      },
    },
    yaxis: {
      labels: {
        style: {
          colors: '#9ca3af',
          fontSize: '12px',
          fontFamily: 'Inter, ui-sans-serif',
          fontWeight: 400,
        },
        formatter: (value) => Math.floor(value),
      },
      min: 0,
    },
    grid: {
      borderColor: '#e5e7eb',
      strokeDashArray: 4,
    },
    tooltip: {
      y: {
        formatter: (value) => `${value} users`,
      },
    },
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await axiosInstance.get('/dashboard/graphic');
        
        // Extract the data object
        const apiData = response.data?.data || {};

        // Create an array for the months in order
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

        // Map the months to their corresponding values from the API response
        const data = months.map(month => {
          const value = apiData[month];
          return typeof value === 'number' ? value : 0;
        });

        setSeries([{ name: 'Users', data }]);
      } catch (error) {
        console.error('Error fetching user chart data:', error);
        setError("Unable to load user overview data right now.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="h-[300px] flex items-center justify-center">
        <div className="animate-pulse text-gray-400">Loading chart...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-[300px] flex items-center justify-center text-sm text-red-500 bg-white rounded-lg p-4">
        {error}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg p-4">
      <ReactApexChart options={chartOptions} series={series} type="bar" height={300} />
    </div>
  );
};

export default SingleBarChart;
