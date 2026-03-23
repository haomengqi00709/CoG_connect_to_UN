// @author Nishitha Thatha Anil
import React from 'react';
import Highcharts from 'highcharts';
import HighchartsReactLib from 'highcharts-react-official';
const HighchartsReact = HighchartsReactLib.default || HighchartsReactLib;
import HighchartsTreemap from 'highcharts/modules/treemap';
import { useTheme } from '../../../context/ThemeContext';

const treemapInit = HighchartsTreemap.default || HighchartsTreemap;
if (typeof treemapInit === 'function') treemapInit(Highcharts);

/**
 * Themed Treemap Chart Component
 * Hierarchical data visualization for SDG distribution, challenge categories
 *
 * @param {Array} data - Array of hierarchical data [{name, value, colorValue}, ...]
 * @param {String} title - Chart title
 * @param {Object} options - Additional Highcharts options
 */
const ThemedTreemapChart = ({ data = [], title, options = {} }) => {
  const { colors, isDark } = useTheme();

  const chartOptions = {
    chart: {
      type: 'treemap',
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
    colorAxis: {
      minColor: isDark ? '#1e293b' : '#e0e7ff',
      maxColor: isDark ? '#9333ea' : '#3b82f6',
    },
    series: [
      {
        type: 'treemap',
        layoutAlgorithm: 'squarified',
        data: data.map((item) => ({
          name: item.name || item.label,
          value: item.value || item.count || 0,
          colorValue: item.colorValue || item.value || item.count || 0,
        })),
        dataLabels: {
          enabled: true,
          style: {
            color: isDark ? '#ffffff' : '#000000',
            textOutline: 'none',
            fontWeight: '600',
            fontSize: '12px',
          },
        },
        levels: [
          {
            level: 1,
            dataLabels: {
              enabled: true,
            },
            borderWidth: 3,
            borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
          },
        ],
      },
    ],
    tooltip: {
      backgroundColor: isDark ? 'rgba(15, 23, 42, 0.95)' : 'rgba(255, 255, 255, 0.95)',
      borderColor: isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)',
      style: {
        color: isDark ? '#f1f5f9' : '#1f2937',
      },
      pointFormat: '<b>{point.name}</b><br/>Value: {point.value:,.0f}',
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

export default ThemedTreemapChart;
