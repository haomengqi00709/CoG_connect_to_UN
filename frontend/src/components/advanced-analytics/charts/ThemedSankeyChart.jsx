// @author Nishitha Thatha Anil
import React from 'react';
import Highcharts from 'highcharts';
import HighchartsReactLib from 'highcharts-react-official';
const HighchartsReact = HighchartsReactLib.default || HighchartsReactLib;
import HighchartsSankey from 'highcharts/modules/sankey';
import { useTheme } from '../../../context/ThemeContext';

// Initialize sankey module once at module load time
if (typeof HighchartsSankey === 'function') {
  HighchartsSankey(Highcharts);
}

/**
 * Themed Sankey Diagram Component
 * Flow visualization for impact paths, SDG interconnections, user journeys
 *
 * @param {Array} data - Array of flow data [{from, to, weight}, ...]
 * @param {String} title - Chart title
 * @param {Object} options - Additional Highcharts options
 */
const ThemedSankeyChart = ({ data = [], title, options = {} }) => {
  const { colors, isDark } = useTheme();

  const chartOptions = {
    chart: {
      type: 'sankey',
      backgroundColor: 'transparent',
      height: 500,
    },
    title: {
      text: title || '',
      style: {
        color: isDark ? colors.textPrimary : '#1f2937',
        fontSize: '16px',
        fontWeight: '600',
      },
    },
    series: [
      {
        name: 'Flow',
        keys: ['from', 'to', 'weight'],
        data: data,
        type: 'sankey',
        dataLabels: {
          enabled: true,
          style: {
            color: isDark ? '#f1f5f9' : '#1f2937',
            fontSize: '11px',
            fontWeight: '600',
            textOutline: 'none',
          },
        },
        nodeWidth: 30,
        nodePadding: 20,
        linkOpacity: 0.5,
        colors: isDark
          ? ['#9333ea', '#a855f7', '#c084fc', '#d8b4fe', '#e9d5ff', '#6366f1', '#818cf8']
          : ['#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe', '#dbeafe', '#2563eb', '#1d4ed8'],
      },
    ],
    tooltip: {
      backgroundColor: isDark ? 'rgba(15, 23, 42, 0.95)' : 'rgba(255, 255, 255, 0.95)',
      borderColor: isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)',
      style: {
        color: isDark ? '#f1f5f9' : '#1f2937',
      },
      headerFormat: '',
      pointFormatter: function () {
        if (this.isNode) {
          return '<b>' + this.name + '</b><br/>Total: ' + Highcharts.numberFormat(this.sum, 0);
        }
        return (
          '<b>' +
          this.fromNode.name +
          '</b> → <b>' +
          this.toNode.name +
          '</b><br/>Flow: ' +
          Highcharts.numberFormat(this.weight, 0)
        );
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

export default ThemedSankeyChart;
