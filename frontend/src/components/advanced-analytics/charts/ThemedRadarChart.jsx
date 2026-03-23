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
import { useTheme } from '../../../context/ThemeContext';

// Register Chart.js components
ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

/**
 * Themed Radar Chart Component
 * Multi-dimensional data visualization with automatic theme adaptation
 * Perfect for comparing metrics across categories (e.g., user contributions across 17 SDGs)
 */
const ThemedRadarChart = ({ data, title, options = {} }) => {
  const { colors, isDark } = useTheme();

  const themedOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: isDark ? colors.chartText : '#1f2937',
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
      r: {
        grid: {
          color: isDark ? colors.chartGrid : 'rgba(0, 0, 0, 0.1)',
        },
        angleLines: {
          color: isDark ? colors.chartGrid : 'rgba(0, 0, 0, 0.1)',
        },
        pointLabels: {
          color: isDark ? colors.chartText : '#6b7280',
          font: {
            size: 11,
          },
        },
        ticks: {
          color: isDark ? colors.chartText : '#6b7280',
          backdropColor: 'transparent',
        },
        beginAtZero: true,
      },
    },
    ...options,
  };

  return (
    <div className="w-full h-full" style={{ minHeight: '300px' }}>
      <Radar data={data} options={themedOptions} />
    </div>
  );
};

export default ThemedRadarChart;
