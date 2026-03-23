// @author Nishitha Thatha Anil
import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, Title } from 'chart.js';

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend, Title);

/**
 * Doughnut Chart Component
 * Wrapper around react-chartjs-2 Doughnut chart for proportional data
 */
const DoughnutChart = ({ data, options = {}, title = '' }) => {
  const defaultOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
      },
      title: {
        display: !!title,
        text: title,
        font: {
          size: 16,
          weight: 'bold',
        },
      },
    },
    ...options,
  };

  return (
    <div style={{ height: '400px' }}>
      <Doughnut data={data} options={defaultOptions} />
    </div>
  );
};

export default DoughnutChart;
