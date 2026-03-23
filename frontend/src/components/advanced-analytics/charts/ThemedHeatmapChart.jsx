// @author Nishitha Thatha Anil
import React from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, Title, Tooltip, Legend } from 'chart.js';
import { MatrixController, MatrixElement } from 'chartjs-chart-matrix';
import { Chart } from 'react-chartjs-2';
import { useTheme } from '../../../context/ThemeContext';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  MatrixController,
  MatrixElement,
  Title,
  Tooltip,
  Legend,
);

/**
 * Themed Heatmap Chart Component
 * 2D grid visualization with automatic theme adaptation
 * Perfect for showing patterns (e.g., completion times by day/hour, activity heatmaps)
 */
const ThemedHeatmapChart = ({ data = [], title, xLabels = [], yLabels = [], options = {} }) => {
  const { colors, isDark } = useTheme();

  // Transform data into matrix format
  const matrixData = data.map((item) => ({
    x: item.x,
    y: item.y,
    v: item.value || 0,
  }));

  const maxValue = Math.max(...data.map((d) => d.value || 0), 1);

  const chartData = {
    datasets: [
      {
        label: title || 'Heatmap',
        data: matrixData,
        backgroundColor(context) {
          const value = context.dataset.data[context.dataIndex]?.v;
          if (!value) return isDark ? 'rgba(51, 65, 85, 0.3)' : 'rgba(200, 200, 200, 0.2)';

          const alpha = (value / maxValue) * 0.8 + 0.2;
          return isDark
            ? `rgba(147, 51, 234, ${alpha})` // Purple for dark mode
            : `rgba(59, 130, 246, ${alpha})`; // Blue for light mode
        },
        borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.5)',
        borderWidth: 1,
        width: ({ chart }) => (chart.chartArea || {}).width / (xLabels.length || 24) - 1,
        height: ({ chart }) => (chart.chartArea || {}).height / (yLabels.length || 7) - 1,
      },
    ],
  };

  const themedOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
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
        callbacks: {
          title: function () {
            return '';
          },
          label: function (context) {
            const v = context.dataset.data[context.dataIndex];
            return `${xLabels[v.x] || v.x}, ${yLabels[v.y] || v.y}: ${v.v}`;
          },
        },
      },
    },
    scales: {
      x: {
        type: 'category',
        labels: xLabels,
        grid: {
          display: false,
        },
        ticks: {
          color: isDark ? colors.chartText : '#6b7280',
        },
      },
      y: {
        type: 'category',
        labels: yLabels,
        offset: true,
        grid: {
          display: false,
        },
        ticks: {
          color: isDark ? colors.chartText : '#6b7280',
        },
      },
    },
    ...options,
  };

  return (
    <div className="w-full h-full" style={{ minHeight: '300px' }}>
      <Chart type="matrix" data={chartData} options={themedOptions} />
    </div>
  );
};

export default ThemedHeatmapChart;
