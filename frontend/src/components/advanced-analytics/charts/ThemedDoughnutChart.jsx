// @author Nishitha Thatha Anil
import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { useTheme } from '../../../context/ThemeContext';

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend);

/**
 * ThemedDoughnutChart Component
 * Doughnut/Pie chart with automatic theme adaptation
 */
const ThemedDoughnutChart = ({ data, options = {} }) => {
  const { colors, isDark } = useTheme();

  const themedOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: options.plugins?.legend?.position || 'right',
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
        callbacks: {
          label: function (context) {
            const label = context.label || '';
            const value = context.parsed || 0;
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = ((value / total) * 100).toFixed(1);
            return `${label}: ${value} (${percentage}%)`;
          },
          ...options.plugins?.tooltip?.callbacks,
        },
      },
    },
    ...options,
  };

  return <Doughnut data={data} options={themedOptions} />;
};

export default ThemedDoughnutChart;
