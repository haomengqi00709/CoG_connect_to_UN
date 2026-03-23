// @author Nishitha Thatha Anil
import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { useTheme } from '../../../context/ThemeContext';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
);

/**
 * Themed Area Chart Component
 * Stacked area chart with automatic theme adaptation
 * Perfect for showing contribution trends over time (e.g., SDG completions, user growth)
 */
const ThemedAreaChart = ({ data, title, options = {} }) => {
  const { colors, isDark } = useTheme();

  const themedOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: isDark ? colors.chartText : '#1f2937',
          font: {
            size: 11,
          },
          usePointStyle: true,
          padding: 10,
          boxWidth: 15,
          boxHeight: 15,
        },
      },
      title: {
        display: !!title,
        text: title,
        color: isDark ? colors.chartText : '#1f2937',
        font: {
          size: 16,
          weight: 'bold',
        },
        padding: {
          bottom: 20,
        },
      },
      tooltip: {
        backgroundColor: isDark ? colors.chartTooltipBg : 'rgba(255, 255, 255, 0.95)',
        titleColor: isDark ? colors.chartText : '#1f2937',
        bodyColor: isDark ? colors.chartText : '#1f2937',
        borderColor: isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)',
        borderWidth: 1,
      },
    },
    scales: {
      x: {
        stacked: true,
        grid: {
          color: isDark ? colors.chartGrid : 'rgba(0, 0, 0, 0.05)',
        },
        ticks: {
          color: isDark ? colors.chartText : '#6b7280',
        },
      },
      y: {
        stacked: true,
        grid: {
          color: isDark ? colors.chartGrid : 'rgba(0, 0, 0, 0.05)',
        },
        ticks: {
          color: isDark ? colors.chartText : '#6b7280',
        },
        beginAtZero: true,
      },
    },
    ...options,
  };

  return (
    <div className="w-full h-full" style={{ minHeight: '300px' }}>
      <Line data={data} options={themedOptions} />
    </div>
  );
};

export default ThemedAreaChart;
