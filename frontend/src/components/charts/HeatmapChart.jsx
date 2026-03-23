// @author Nishitha Thatha Anil
import React from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, Title, Tooltip, Legend } from 'chart.js';
import { MatrixController, MatrixElement } from 'chartjs-chart-matrix';
import { Chart } from 'react-chartjs-2';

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
 * Heatmap Chart Component
 * Displays data in a 2D grid with color intensity representing values
 * Perfect for showing patterns (e.g., completion times by day/hour)
 */
const HeatmapChart = ({ data, title, xLabels = [], yLabels = [], options = {} }) => {
  // Transform data into matrix format
  const matrixData = data.map((item, index) => ({
    x: item.x,
    y: item.y,
    v: item.value,
  }));

  const chartData = {
    datasets: [
      {
        label: title || 'Heatmap',
        data: matrixData,
        backgroundColor(context) {
          const value = context.dataset.data[context.dataIndex]?.v;
          if (!value) return 'rgba(200, 200, 200, 0.2)';

          const alpha = (value / Math.max(...data.map((d) => d.value))) * 0.8 + 0.2;
          return `rgba(59, 130, 246, ${alpha})`;
        },
        borderColor: 'rgba(255, 255, 255, 0.5)',
        borderWidth: 1,
        width: ({ chart }) => (chart.chartArea || {}).width / (xLabels.length || 24) - 1,
        height: ({ chart }) => (chart.chartArea || {}).height / (yLabels.length || 7) - 1,
      },
    ],
  };

  const defaultOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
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
          size: 12,
        },
        callbacks: {
          title: function () {
            return '';
          },
          label: function (context) {
            const v = context.dataset.data[context.dataIndex];
            const xLabel = xLabels[v.x] || `X: ${v.x}`;
            const yLabel = yLabels[v.y] || `Y: ${v.y}`;
            return [`${yLabel}`, `${xLabel}`, `Count: ${v.v}`];
          },
        },
      },
    },
    scales: {
      x: {
        type: 'category',
        labels: xLabels,
        offset: true,
        ticks: {
          font: {
            size: 10,
          },
        },
        grid: {
          display: false,
        },
      },
      y: {
        type: 'category',
        labels: yLabels,
        offset: true,
        ticks: {
          font: {
            size: 10,
          },
        },
        grid: {
          display: false,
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

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        <p>No data available for heatmap</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-[300px] relative">
      <Chart type="matrix" data={chartData} options={mergedOptions} />
    </div>
  );
};

export default HeatmapChart;
