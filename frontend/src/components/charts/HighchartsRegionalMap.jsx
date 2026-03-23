import React, { useEffect, useRef, useState } from 'react';
import Highcharts from 'highcharts';
import HighchartsReactLib from 'highcharts-react-official';
const HighchartsReact = HighchartsReactLib.default || HighchartsReactLib;

// Import map module - it self-registers with Highcharts
import 'highcharts/modules/map';

/**
 * HighchartsRegionalMap Component
 * Interactive world map showing SDG activity by region/country
 * Author: Nishitha Thatha Anil
 */
const HighchartsRegionalMap = ({ locationData, selectedRegion, onRegionClick }) => {
  const chartRef = useRef(null);
  const [topology, setTopology] = useState(null);
  const [mapData, setMapData] = useState([]);

  // Country code mapping (ISO 3166-1 alpha-2)
  const countryCodeMap = {
    // North America
    'United States': 'US',
    USA: 'US',
    US: 'US',
    Canada: 'CA',
    Mexico: 'MX',
    // Europe
    'United Kingdom': 'GB',
    UK: 'GB',
    Germany: 'DE',
    France: 'FR',
    Spain: 'ES',
    Italy: 'IT',
    Netherlands: 'NL',
    Belgium: 'BE',
    Switzerland: 'CH',
    Austria: 'AT',
    Sweden: 'SE',
    Norway: 'NO',
    Denmark: 'DK',
    Finland: 'FI',
    Poland: 'PL',
    Portugal: 'PT',
    Ireland: 'IE',
    Greece: 'GR',
    'Czech Republic': 'CZ',
    // Asia
    India: 'IN',
    China: 'CN',
    Japan: 'JP',
    'South Korea': 'KR',
    Singapore: 'SG',
    Thailand: 'TH',
    Vietnam: 'VN',
    Philippines: 'PH',
    Indonesia: 'ID',
    Malaysia: 'MY',
    Pakistan: 'PK',
    Bangladesh: 'BD',
    'Sri Lanka': 'LK',
    Nepal: 'NP',
    Israel: 'IL',
    UAE: 'AE',
    'Saudi Arabia': 'SA',
    Turkey: 'TR',
    // Africa
    Nigeria: 'NG',
    'South Africa': 'ZA',
    Kenya: 'KE',
    Ghana: 'GH',
    Egypt: 'EG',
    Morocco: 'MA',
    Ethiopia: 'ET',
    Tanzania: 'TZ',
    Uganda: 'UG',
    Rwanda: 'RW',
    // South America
    Brazil: 'BR',
    Argentina: 'AR',
    Chile: 'CL',
    Colombia: 'CO',
    Peru: 'PE',
    Venezuela: 'VE',
    Ecuador: 'EC',
    Uruguay: 'UY',
    // Oceania
    Australia: 'AU',
    'New Zealand': 'NZ',
    Fiji: 'FJ',
    'Papua New Guinea': 'PG',
  };

  const continentMap = {
    // North America
    US: 'North America',
    CA: 'North America',
    MX: 'North America',
    // Europe
    GB: 'Europe',
    DE: 'Europe',
    FR: 'Europe',
    ES: 'Europe',
    IT: 'Europe',
    NL: 'Europe',
    BE: 'Europe',
    CH: 'Europe',
    AT: 'Europe',
    SE: 'Europe',
    NO: 'Europe',
    DK: 'Europe',
    FI: 'Europe',
    PL: 'Europe',
    PT: 'Europe',
    IE: 'Europe',
    GR: 'Europe',
    CZ: 'Europe',
    // Asia
    IN: 'Asia',
    CN: 'Asia',
    JP: 'Asia',
    KR: 'Asia',
    SG: 'Asia',
    TH: 'Asia',
    VN: 'Asia',
    PH: 'Asia',
    ID: 'Asia',
    MY: 'Asia',
    PK: 'Asia',
    BD: 'Asia',
    LK: 'Asia',
    NP: 'Asia',
    IL: 'Asia',
    AE: 'Asia',
    SA: 'Asia',
    TR: 'Asia',
    // Africa
    NG: 'Africa',
    ZA: 'Africa',
    KE: 'Africa',
    GH: 'Africa',
    EG: 'Africa',
    MA: 'Africa',
    ET: 'Africa',
    TZ: 'Africa',
    UG: 'Africa',
    RW: 'Africa',
    // South America
    BR: 'South America',
    AR: 'South America',
    CL: 'South America',
    CO: 'South America',
    PE: 'South America',
    VE: 'South America',
    EC: 'South America',
    UY: 'South America',
    // Oceania
    AU: 'Oceania',
    NZ: 'Oceania',
    FJ: 'Oceania',
    PG: 'Oceania',
  };

  // Map URLs for different regions
  const regionMapUrls = {
    all: 'https://cdn.jsdelivr.net/npm/@highcharts/map-collection@2/custom/world.topo.json',
    'North America':
      'https://cdn.jsdelivr.net/npm/@highcharts/map-collection@2/custom/north-america.topo.json',
    'South America':
      'https://cdn.jsdelivr.net/npm/@highcharts/map-collection@2/custom/south-america.topo.json',
    Europe: 'https://cdn.jsdelivr.net/npm/@highcharts/map-collection@2/custom/europe.topo.json',
    Asia: 'https://cdn.jsdelivr.net/npm/@highcharts/map-collection@2/custom/asia.topo.json',
    Africa: 'https://cdn.jsdelivr.net/npm/@highcharts/map-collection@2/custom/africa.topo.json',
    Oceania: 'https://cdn.jsdelivr.net/npm/@highcharts/map-collection@2/custom/oceania.topo.json',
    Other: 'https://cdn.jsdelivr.net/npm/@highcharts/map-collection@2/custom/world.topo.json',
  };

  // Load map topology based on selected region
  useEffect(() => {
    const fetchTopology = async () => {
      try {
        const mapUrl = regionMapUrls[selectedRegion] || regionMapUrls['all'];
        const response = await fetch(mapUrl);
        const data = await response.json();
        setTopology(data);
      } catch (error) {
        console.error('Error loading map topology:', error);
      }
    };

    fetchTopology();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRegion]);

  // Process location data into map format
  useEffect(() => {
    if (!locationData || locationData.length === 0) return;

    // Aggregate completions by country code
    const countryData = {};

    locationData.forEach((loc) => {
      // Extract country from location string (e.g., "Toronto, Canada" -> "Canada")
      const parts = loc.location.split(',').map((p) => p.trim());
      const countryName = parts[parts.length - 1];

      // Get ISO country code
      const countryCode = countryCodeMap[countryName];
      if (!countryCode) return;

      // Get continent
      const continent = continentMap[countryCode];

      // Filter by selected region (if not 'all')
      if (selectedRegion !== 'all' && continent !== selectedRegion) {
        return;
      }

      if (!countryData[countryCode]) {
        countryData[countryCode] = {
          code: countryCode,
          value: 0,
          users: 0,
          continent: continent || 'Other',
        };
      }

      countryData[countryCode].value += parseInt(loc.completionCount) || 0;
      countryData[countryCode].users += parseInt(loc.uniqueUsers) || 0;
    });

    // Convert to array format for Highcharts
    const data = Object.values(countryData).map((country) => ({
      'hc-key': country.code.toLowerCase(),
      code: country.code,
      value: country.value,
      users: country.users,
      continent: country.continent,
    }));

    setMapData(data);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locationData, selectedRegion]);

  // Chart options
  const chartOptions = {
    chart: {
      map: topology,
      height: 500,
      backgroundColor: '#f0f9ff',
      animation: {
        duration: 1000,
        easing: 'easeOutBounce',
      },
    },
    title: {
      text: selectedRegion === 'all' ? 'World Map' : `${selectedRegion} Map`,
      style: {
        fontSize: '14px',
        fontWeight: 'bold',
        color: '#1f2937',
      },
    },
    credits: {
      enabled: false,
    },
    mapNavigation: {
      enabled: true,
      enableMouseWheelZoom: true,
      buttonOptions: {
        verticalAlign: 'bottom',
        theme: {
          'stroke-width': 1,
          stroke: '#3B82F6',
          fill: '#ffffff',
          r: 5,
          states: {
            hover: {
              fill: '#3B82F6',
              stroke: '#2563EB',
            },
          },
        },
      },
    },
    colorAxis: {
      min: 0,
      minColor: 'rgba(59, 130, 246, 0.2)',
      maxColor: 'rgba(59, 130, 246, 1)',
      labels: {
        format: '{value}',
      },
    },
    legend: {
      enabled: true,
      align: 'left',
      verticalAlign: 'bottom',
      layout: 'horizontal',
      title: {
        text: 'Completions',
      },
    },
    tooltip: {
      useHTML: true,
      formatter: function () {
        const point = this.point;
        if (point.value === undefined || point.value === null) {
          return `<b>${point.name}</b><br/>No data`;
        }
        return `
          <div style="padding: 8px;">
            <b>${point.name}</b><br/>
            <span style="color: #3B82F6;">●</span> Completions: <b>${point.value.toLocaleString()}</b><br/>
            <span style="color: #10B981;">●</span> Users: <b>${point.users || 0}</b><br/>
            <span style="color: #6B7280;">●</span> Region: <b>${point.continent || 'Unknown'}</b>
          </div>
        `;
      },
    },
    plotOptions: {
      map: {
        animation: {
          duration: 800,
        },
        states: {
          hover: {
            color: '#FBBF24',
            borderColor: '#F59E0B',
            borderWidth: 3,
            brightness: 0.1,
            animation: {
              duration: 200,
            },
          },
          select: {
            color: '#10B981',
            borderColor: '#059669',
            borderWidth: 3,
          },
        },
        events: {
          click: function (e) {
            if (e.point && e.point.continent && onRegionClick) {
              // Add pulse animation on click
              const point = e.point;
              point.graphic.attr({
                scaleX: 1.1,
                scaleY: 1.1,
              });
              setTimeout(() => {
                point.graphic.attr({
                  scaleX: 1,
                  scaleY: 1,
                });
              }, 300);
              onRegionClick(e.point.continent);
            }
          },
        },
      },
      series: {
        animation: {
          duration: 1000,
          easing: 'easeOutBounce',
        },
      },
    },
    series: [
      {
        name: 'Countries',
        data: mapData,
        joinBy: 'hc-key',
        dataLabels: {
          enabled: false,
          format: '{point.name}',
        },
        borderColor: '#ffffff',
        borderWidth: 1,
        nullColor: 'rgba(200, 200, 200, 0.3)',
      },
    ],
  };

  if (!topology) {
    return (
      <div className="flex items-center justify-center h-96 bg-gray-50 rounded-lg">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">
            Loading {selectedRegion === 'all' ? 'world' : selectedRegion} map...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <HighchartsReact
        key={selectedRegion} // Force re-render when region changes
        highcharts={Highcharts}
        constructorType={'mapChart'}
        options={chartOptions}
        ref={chartRef}
      />
    </div>
  );
};

export default HighchartsRegionalMap;
