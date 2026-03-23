// @author Nishitha Thatha Anil
import React from 'react';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Radar } from 'react-chartjs-2';

// Register Chart.js components
ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

/**
 * Radar Chart Component
 * Displays multi-dimensional data in a circular/spider chart format
 * Perfect for comparing multiple metrics across categories (e.g., user contributions across all 17 SDGs)
 */
const RadarChart = ({ data, title, options = {} }) => {
  const defaultOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          font: {
            size: 12,
          },
          usePointStyle: true,
          padding: 15,
        },
      },
      title: {
        display: !!title,
        text: title,
        font: {
          size: 16,
          weight: 'bold',
        },
        padding: {
          top: 10,
          bottom: 20,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 12,
        titleFont: {
          size: 14,
          weight: 'bold',
        },
        bodyFont: {
          size: 13,
        },
        displayColors: true,
        callbacks: {
          label: function (context) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            label += context.parsed.r !== null ? context.parsed.r : '';
            return label;
          },
        },
      },
    },
    scales: {
      r: {
        beginAtZero: true,
        ticks: {
          font: {
            size: 11,
          },
          stepSize: 1,
        },
        pointLabels: {
          font: {
            size: 11,
            weight: '500',
          },
          callback: function (value) {
            // Truncate long labels
            if (value.length > 20) {
              return value.substring(0, 20) + '...';
            }
            return value;
          },
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
        angleLines: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
      },
    },
  };

  const mergedOptions = {
    ...defaultOptions,
    ...options,
    plugins: {
      ...defaultOptions.plugins,
      ...options.plugins,
    },
    scales: {
      ...defaultOptions.scales,
      ...options.scales,
    },
  };

  if (!data || !data.labels || !data.datasets) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        <p>No data available for radar chart</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-[300px] relative">
      <Radar data={data} options={mergedOptions} />
    </div>
  );
};

export default RadarChart;
