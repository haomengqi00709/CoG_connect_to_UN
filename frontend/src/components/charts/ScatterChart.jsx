// @author Nishitha Thatha Anil
import React from 'react';
import { Chart as ChartJS, LinearScale, PointElement, Tooltip, Legend } from 'chart.js';
import { Scatter } from 'react-chartjs-2';

ChartJS.register(LinearScale, PointElement, Tooltip, Legend);

/**
 * Scatter Chart Component
 * Displays scatter plot with optional bubble sizing
 */
const ScatterChart = ({ data, options }) => {
  const defaultOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top',
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.x !== null) {
              label += `X: ${context.parsed.x}, Y: ${context.parsed.y}`;
            }
            // Add bubble size info if available
            if (context.raw.r !== undefined) {
              label += `, Size: ${context.raw.r}`;
            }
            return label;
          },
        },
      },
    },
    scales: {
      x: {
        type: 'linear',
        position: 'bottom',
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
        },
        ticks: {
          color: '#666',
        },
      },
      y: {
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
        },
        ticks: {
          color: '#666',
        },
      },
    },
  };

  const mergedOptions = {
    ...defaultOptions,
    ...options,
    plugins: {
      ...defaultOptions.plugins,
      ...(options?.plugins || {}),
    },
    scales: {
      ...defaultOptions.scales,
      ...(options?.scales || {}),
    },
  };

  return (
    <div style={{ position: 'relative', height: '400px', width: '100%' }}>
      <Scatter data={data} options={mergedOptions} />
    </div>
  );
};

export default ScatterChart;
