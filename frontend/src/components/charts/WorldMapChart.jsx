// @author Nishitha Thatha Anil
import React, { useEffect, useRef } from 'react';
import { Chart as ChartJS, Title, Tooltip, Legend } from 'chart.js';
import { ChoroplethController, GeoFeature, ColorScale, ProjectionScale } from 'chartjs-chart-geo';

// Register Chart.js components
ChartJS.register(
  Title,
  Tooltip,
  Legend,
  ChoroplethController,
  GeoFeature,
  ColorScale,
  ProjectionScale,
);

const WorldMapChart = ({ locationData = [] }) => {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  useEffect(() => {
    if (!chartRef.current || !locationData || locationData.length === 0) return;

    const ctx = chartRef.current.getContext('2d');

    // Fetch world map GeoJSON
    const loadMapData = async () => {
      try {
        const response = await fetch('https://unpkg.com/world-atlas@2/countries-50m.json');
        const worldData = await response.json();

        // Convert TopoJSON to GeoJSON
        const { feature } = await import('topojson-client');
        const countries = feature(worldData, worldData.objects.countries).features;

        // Create a map of country codes to action counts
        const locationMap = {};
        locationData.forEach((loc) => {
          // Try to extract country from location string
          const location = loc.location?.toLowerCase() || '';

          // Simple country mapping (can be enhanced)
          const countryMapping = {
            usa: 840,
            'united states': 840,
            canada: 124,
            uk: 826,
            'united kingdom': 826,
            india: 356,
            china: 156,
            japan: 392,
            germany: 276,
            france: 250,
            australia: 36,
            brazil: 76,
            mexico: 484,
            italy: 380,
            spain: 724,
            netherlands: 528,
            sweden: 752,
            norway: 578,
            denmark: 208,
            finland: 246,
            poland: 616,
            russia: 643,
            'south africa': 710,
            nigeria: 566,
            kenya: 404,
            egypt: 818,
            'saudi arabia': 682,
            uae: 784,
            'south korea': 410,
            singapore: 702,
            malaysia: 458,
            thailand: 764,
            vietnam: 704,
            philippines: 608,
            indonesia: 360,
            'new zealand': 554,
            argentina: 32,
            chile: 152,
            colombia: 170,
            peru: 604,
          };

          // Find matching country code
          for (const [countryName, code] of Object.entries(countryMapping)) {
            if (location.includes(countryName)) {
              locationMap[code] =
                (locationMap[code] || 0) + parseInt(loc.completionCount || loc.actionCount || 0);
              break;
            }
          }
        });

        // Add action count to country features
        const enrichedCountries = countries.map((country) => ({
          feature: country,
          value: locationMap[country.id] || 0,
        }));

        // Destroy previous chart instance
        if (chartInstance.current) {
          chartInstance.current.destroy();
        }

        // Create new chart
        chartInstance.current = new ChartJS(ctx, {
          type: 'choropleth',
          data: {
            labels: enrichedCountries.map((d) => d.feature.properties.name),
            datasets: [
              {
                label: 'SDG Actions by Country',
                data: enrichedCountries.map((d) => ({
                  feature: d.feature,
                  value: d.value,
                })),
                backgroundColor: (context) => {
                  if (context.dataIndex == null) return null;
                  const value = context.dataset.data[context.dataIndex].value;
                  if (value === 0) return '#e5e7eb'; // Gray for no data

                  // Color scale from light blue to dark blue
                  const maxValue = Math.max(...enrichedCountries.map((d) => d.value));
                  const intensity = Math.min(value / maxValue, 1);

                  // SDG blue color scale
                  const r = Math.floor(59 + (255 - 59) * (1 - intensity));
                  const g = Math.floor(130 + (255 - 130) * (1 - intensity));
                  const b = Math.floor(246 + (255 - 246) * (1 - intensity));
                  return `rgba(${r}, ${g}, ${b}, 0.8)`;
                },
                borderColor: '#cbd5e1',
                borderWidth: 0.5,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                display: false,
              },
              tooltip: {
                callbacks: {
                  label: (context) => {
                    const value = context.raw.value;
                    return `${context.label}: ${value} action${value !== 1 ? 's' : ''}`;
                  },
                },
              },
              title: {
                display: true,
                text: 'SDG Actions by Geographic Location',
                font: {
                  size: 16,
                  weight: 'bold',
                },
                padding: 20,
              },
            },
            scales: {
              projection: {
                axis: 'x',
                projection: 'equalEarth',
              },
            },
          },
        });
      } catch (error) {
        console.error('Error loading world map data:', error);
      }
    };

    loadMapData();

    // Cleanup on unmount
    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [locationData]);

  return (
    <div style={{ position: 'relative', height: '500px', width: '100%' }}>
      <canvas ref={chartRef}></canvas>
    </div>
  );
};

export default WorldMapChart;
