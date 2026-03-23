// @author Nishitha Thatha Anil
import React from 'react';
import Highcharts from 'highcharts';
import HighchartsReactLib from 'highcharts-react-official';
const HighchartsReact = HighchartsReactLib.default || HighchartsReactLib;
import HighchartsFunnel from 'highcharts/modules/funnel';
import { useTheme } from '../../../context/ThemeContext';

// Register the funnel module (idempotent — Highcharts guards against double-init)
const funnelInit = HighchartsFunnel.default || HighchartsFunnel;
if (typeof funnelInit === 'function') funnelInit(Highcharts);

/**
 * Themed Funnel Chart Component
 * Funnel charts for conversion flows, challenge completion stages
 *
 * @param {Array} data - Array of funnel stage data [{name, value}, ...]
 * @param {String} title - Chart title
 * @param {Object} options - Additional Highcharts options
 */
const ThemedFunnelChart = ({ data = [], title, options = {} }) => {
  const { colors, isDark } = useTheme();

  const chartOptions = {
    chart: {
      type: 'funnel',
      backgroundColor: 'transparent',
      height: 400,
    },
    title: {
      text: title || '',
      style: {
        color: isDark ? colors.textPrimary : '#1f2937',
        fontSize: '16px',
        fontWeight: '600',
      },
    },
    plotOptions: {
      funnel: {
        dataLabels: {
          enabled: true,
          formatter: function () {
            return '<b>' + this.point.name + '</b> (' + Highcharts.numberFormat(this.y, 0) + ')';
          },
          color: isDark ? '#f1f5f9' : '#1f2937',
          softConnector: true,
        },
        center: ['50%', '50%'],
        neckWidth: '30%',
        neckHeight: '25%',
        width: '80%',
      },
    },
    legend: {
      enabled: false,
    },
    series: [
      {
        name: 'Funnel',
        data: data.map((item) => ({
          name: item.name || item.label,
          y: item.value || item.count || 0,
        })),
        colors: isDark
          ? ['#9333ea', '#a855f7', '#c084fc', '#d8b4fe', '#e9d5ff']
          : ['#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe', '#dbeafe'],
      },
    ],
    tooltip: {
      backgroundColor: isDark ? 'rgba(15, 23, 42, 0.95)' : 'rgba(255, 255, 255, 0.95)',
      borderColor: isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)',
      style: {
        color: isDark ? '#f1f5f9' : '#1f2937',
      },
      formatter: function () {
        const percentage = ((this.y / data[0]?.value) * 100).toFixed(1);
        return `<b>${this.point.name}</b><br/>Count: ${this.y.toLocaleString()}<br/>Conversion: ${percentage}%`;
      },
    },
    credits: {
      enabled: false,
    },
    ...options,
  };

  return (
    <div className="w-full h-full">
      <HighchartsReact highcharts={Highcharts} options={chartOptions} />
    </div>
  );
};

export default ThemedFunnelChart;
