// @author Nishitha Thatha Anil
import React, { useRef } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { useTheme } from '../../../context/ThemeContext';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler);

/**
 * ThemedStarChart
 * Replicates the star-history.com aesthetic:
 *  - Smooth curved line with gradient fill underneath
 *  - No dots (points hidden except on hover)
 *  - Minimal horizontal grid lines only
 *  - No chart border/box
 *  - Vertical crosshair + floating tooltip on hover
 *  - Supports multiple series (each gets its own color + gradient)
 *
 * Usage:
 *   <ThemedStarChart
 *     data={chartjsDataObject}   // standard Chart.js data with datasets
 *     options={{}}               // optional Chart.js option overrides
 *     height={320}               // optional height in px (default 320)
 *   />
 *
 * Each dataset should provide borderColor. The gradient fill is auto-derived.
 * Example dataset:
 *   { label: 'User Growth', data: [...], borderColor: '#a78bfa' }
 */

// Chart.js plugin: draws a vertical crosshair line at the hover position
const crosshairPlugin = {
  id: 'crosshair',
  afterDraw(chart) {
    if (!chart.tooltip?._active?.length) return;
    const {
      ctx,
      chartArea: { top, bottom },
    } = chart;
    const x = chart.tooltip._active[0].element.x;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x, bottom);
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(156, 163, 175, 0.5)';
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.restore();
  },
};

const ThemedStarChart = ({ data, options = {}, height = 320 }) => {
  const { colors, isDark } = useTheme();
  const chartRef = useRef(null);

  // Build datasets with gradient fill derived from each dataset's borderColor
  const enhancedData = {
    ...data,
    datasets: (data?.datasets || []).map((ds) => {
      const color = ds.borderColor || (isDark ? '#a78bfa' : '#3b82f6');
      return {
        ...ds,
        borderColor: color,
        borderWidth: 2,
        tension: 0.4,
        fill: true,
        // backgroundColor is set via a callback so we can use a canvas gradient
        backgroundColor: (context) => {
          const chart = context.chart;
          const { ctx, chartArea } = chart;
          if (!chartArea) return 'transparent';
          const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
          // Parse hex or rgb color for gradient stops
          const hex = color.replace('#', '');
          const r = parseInt(hex.substring(0, 2), 16) || 100;
          const g = parseInt(hex.substring(2, 4), 16) || 100;
          const b = parseInt(hex.substring(4, 6), 16) || 200;
          gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.3)`);
          gradient.addColorStop(0.5, `rgba(${r}, ${g}, ${b}, 0.08)`);
          gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
          return gradient;
        },
        pointRadius: 0,
        pointHoverRadius: 5,
        pointHoverBackgroundColor: color,
        pointHoverBorderColor: isDark ? '#1e293b' : '#ffffff',
        pointHoverBorderWidth: 2,
      };
    }),
  };

  const themedOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        display: (data?.datasets?.length || 0) > 1,
        position: 'top',
        align: 'end',
        labels: {
          color: isDark ? colors.chartText : '#6b7280',
          font: { size: 12 },
          usePointStyle: true,
          pointStyleWidth: 16,
          padding: 16,
          boxHeight: 2,
        },
      },
      tooltip: {
        backgroundColor: isDark ? 'rgba(15, 23, 42, 0.95)' : 'rgba(255, 255, 255, 0.97)',
        titleColor: isDark ? '#e2e8f0' : '#111827',
        bodyColor: isDark ? '#94a3b8' : '#374151',
        borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
        borderWidth: 1,
        padding: { x: 14, y: 10 },
        cornerRadius: 10,
        displayColors: true,
        boxWidth: 8,
        boxHeight: 8,
        usePointStyle: true,
        callbacks: {
          title: (items) => items[0]?.label || '',
          label: (item) => ` ${item.dataset.label}: ${item.formattedValue}`,
        },
        ...options.plugins?.tooltip,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: {
          color: isDark ? '#64748b' : '#9ca3af',
          font: { size: 11 },
          maxRotation: 0,
          maxTicksLimit: 8,
          ...options.scales?.x?.ticks,
        },
        ...options.scales?.x,
      },
      y: {
        beginAtZero: true,
        grid: {
          color: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)',
          drawTicks: false,
        },
        border: { display: false, dash: [4, 4] },
        ticks: {
          color: isDark ? '#64748b' : '#9ca3af',
          font: { size: 11 },
          padding: 8,
          ...options.scales?.y?.ticks,
        },
        ...options.scales?.y,
      },
    },
    // Spread remaining options but don't overwrite plugins/scales
    animation: options.animation,
    elements: options.elements,
  };

  return (
    <div style={{ width: '100%', height: `${height}px` }}>
      <Line
        ref={chartRef}
        data={enhancedData}
        options={themedOptions}
        plugins={[crosshairPlugin]}
      />
    </div>
  );
};

export default ThemedStarChart;
