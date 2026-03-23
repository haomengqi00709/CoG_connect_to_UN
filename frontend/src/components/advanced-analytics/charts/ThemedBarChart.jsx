// @author Nishitha Thatha Anil
import React from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { useTheme } from '../../../context/ThemeContext';

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

/**
 * ThemedBarChart Component
 * Bar chart with automatic theme adaptation
 */
const ThemedBarChart = ({ data, options = {} }) => {
  const { colors, isDark } = useTheme();

  const themedOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: options.plugins?.legend?.display !== false,
        position: options.plugins?.legend?.position || 'top',
        labels: {
          color: colors.chartText,
          padding: 15,
          font: {
            size: 11,
          },
          ...options.plugins?.legend?.labels,
        },
      },
      tooltip: {
        backgroundColor: colors.chartTooltipBg,
        titleColor: colors.chartText,
        bodyColor: colors.chartText,
        borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
        borderWidth: 1,
        padding: 12,
        ...options.plugins?.tooltip,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: colors.chartGrid,
          drawBorder: false,
        },
        ticks: {
          color: colors.chartText,
          ...options.scales?.y?.ticks,
        },
        ...options.scales?.y,
      },
      x: {
        grid: {
          display: false,
          ...options.scales?.x?.grid,
        },
        ticks: {
          color: colors.chartText,
          ...options.scales?.x?.ticks,
        },
        ...options.scales?.x,
      },
    },
    ...options,
  };

  return <Bar data={data} options={themedOptions} />;
};

export default ThemedBarChart;
