import React, { useState, useEffect, useRef, useMemo } from 'react';
import { analyticsAPI } from '../../services/api';
import SkeletonCard from '../../components/common/SkeletonCard';
import BarChart from '../../components/charts/BarChart';
import DoughnutChart from '../../components/charts/DoughnutChart';
import WorldMapChart from '../../components/charts/WorldMapChart';
import HighchartsRegionalMap from '../../components/charts/HighchartsRegionalMap';
import NerdPanel from '../../components/common/NerdPanel';
import useNerdStats from '../../hooks/useNerdStats';

/**
 * Geographic Analytics Tab
 * Group F: Geographic & Location Analytics
 * Author: Nishitha Thatha Anil
 */
const GeographicTab = () => {
  const { isNerdMode } = useNerdStats();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [locationMapData, setLocationMapData] = useState([]);
  const [topLocations, setTopLocations] = useState([]);
  const [urbanRural, setUrbanRural] = useState([]);
  const [sdgByLocation, setSdgByLocation] = useState([]);
  const [sdgDiversity, setSdgDiversity] = useState([]);
  const [nerdStats, setNerdStats] = useState({});

  // Regional filtering
  const [selectedRegion, setSelectedRegion] = useState('all');
  const [regionalData, setRegionalData] = useState([]);

  // Country to continent mapping
  const countryToContinentMap = {
    // North America
    'United States': 'North America',
    USA: 'North America',
    US: 'North America',
    Canada: 'North America',
    Mexico: 'North America',
    // Europe
    'United Kingdom': 'Europe',
    UK: 'Europe',
    Germany: 'Europe',
    France: 'Europe',
    Spain: 'Europe',
    Italy: 'Europe',
    Netherlands: 'Europe',
    Belgium: 'Europe',
    Switzerland: 'Europe',
    Austria: 'Europe',
    Sweden: 'Europe',
    Norway: 'Europe',
    Denmark: 'Europe',
    Finland: 'Europe',
    Poland: 'Europe',
    Portugal: 'Europe',
    Ireland: 'Europe',
    Greece: 'Europe',
    'Czech Republic': 'Europe',
    // Asia
    India: 'Asia',
    China: 'Asia',
    Japan: 'Asia',
    'South Korea': 'Asia',
    Singapore: 'Asia',
    Thailand: 'Asia',
    Vietnam: 'Asia',
    Philippines: 'Asia',
    Indonesia: 'Asia',
    Malaysia: 'Asia',
    Pakistan: 'Asia',
    Bangladesh: 'Asia',
    'Sri Lanka': 'Asia',
    Nepal: 'Asia',
    Israel: 'Asia',
    UAE: 'Asia',
    'Saudi Arabia': 'Asia',
    Turkey: 'Asia',
    // Africa
    Nigeria: 'Africa',
    'South Africa': 'Africa',
    Kenya: 'Africa',
    Ghana: 'Africa',
    Egypt: 'Africa',
    Morocco: 'Africa',
    Ethiopia: 'Africa',
    Tanzania: 'Africa',
    Uganda: 'Africa',
    Rwanda: 'Africa',
    // South America
    Brazil: 'South America',
    Argentina: 'South America',
    Chile: 'South America',
    Colombia: 'South America',
    Peru: 'South America',
    Venezuela: 'South America',
    Ecuador: 'South America',
    Uruguay: 'South America',
    // Oceania
    Australia: 'Oceania',
    'New Zealand': 'Oceania',
    Fiji: 'Oceania',
    'Papua New Guinea': 'Oceania',
  };

  // Extract country from location string (e.g., "Toronto, Canada" -> "Canada")
  const extractCountry = (location) => {
    if (!location) return 'Unknown';
    const parts = location.split(',').map((p) => p.trim());
    return parts[parts.length - 1]; // Last part is usually country
  };

  // Get continent from country
  const getContinent = (country) => {
    return countryToContinentMap[country] || 'Other';
  };

  const mountedRef = useRef(true);

  // Process regional data from location data
  useEffect(() => {
    if (locationMapData.length > 0) {
      const regionMap = {};

      locationMapData.forEach((loc) => {
        const country = extractCountry(loc.location);
        const continent = getContinent(country);

        if (!regionMap[continent]) {
          regionMap[continent] = {
            region: continent,
            completions: 0,
            users: 0,
            locations: 0,
            countries: new Set(),
          };
        }

        regionMap[continent].completions += parseInt(loc.totalCompletions) || 0;
        regionMap[continent].users += parseInt(loc.userCount) || 0;
        regionMap[continent].locations += 1;
        regionMap[continent].countries.add(country);
      });

      // Convert to array and calculate averages
      const regionsArray = Object.values(regionMap).map((region) => ({
        ...region,
        countries: region.countries.size,
        avgCompletionsPerLocation: (region.completions / region.locations).toFixed(1),
        avgUsersPerLocation: (region.users / region.locations).toFixed(1),
      }));

      setRegionalData(regionsArray.sort((a, b) => b.completions - a.completions));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locationMapData]);

  useEffect(() => {
    mountedRef.current = true;
    fetchGeographicData();
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const fetchGeographicData = async () => {
    try {
      setLoading(true);
      setError(null);

      const t0 = Date.now();
      const [locationsRes, urbanRuralRes, sdgLocRes, diversityRes] = await Promise.all([
        analyticsAPI.getTopLocationsByActivity({ limit: 100 }), // Get more locations for the map
        analyticsAPI.getUrbanRuralParticipation(),
        analyticsAPI.getSDGFocusByGeography({ limit: 10 }),
        analyticsAPI.getSDGDiversityByLocation({ limit: 15 }),
      ]);
      const elapsed = Date.now() - t0;

      if (!mountedRef.current) return;
      const locations = locationsRes.data || [];
      setLocationMapData(locations);
      setTopLocations(locations.slice(0, 15)); // Use top 15 for the bar chart
      if (urbanRuralRes.success) setUrbanRural(urbanRuralRes.data || []);
      if (sdgLocRes.success) setSdgByLocation(sdgLocRes.data || []);
      if (diversityRes.success) setSdgDiversity(diversityRes.data || []);

      setNerdStats({
        locations: { responseTime: elapsed, rowCount: locations.length },
        urbanRural: { responseTime: elapsed, rowCount: (urbanRuralRes.data || []).length },
        sdgByLoc: { responseTime: elapsed, rowCount: (sdgLocRes.data || []).length },
        sdgDiversity: { responseTime: elapsed, rowCount: (diversityRes.data || []).length },
      });
    } catch (err) {
      if (!mountedRef.current) return;
      console.error('Error fetching geographic data:', err);
      setError(err.message);
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  };

  const topLocationsChartData = useMemo(() => {
    if (!topLocations.length) return null;

    return {
      labels: topLocations.map(
        (loc) => loc.location.substring(0, 30) + (loc.location.length > 30 ? '...' : ''),
      ),
      datasets: [
        {
          label: 'Completions',
          data: topLocations.map((loc) => parseInt(loc.totalCompletions)),
          backgroundColor: 'rgba(59, 130, 246, 0.8)',
          borderColor: 'rgb(59, 130, 246)',
          borderWidth: 1,
        },
      ],
    };
  }, [topLocations]);

  const urbanRuralChartData = useMemo(() => {
    if (!urbanRural.length) return null;

    const sortOrder = { URBAN: 0, SUBURBAN: 1, RURAL: 2, UNKNOWN: 3 };
    const sorted = [...urbanRural].sort((a, b) => sortOrder[a.areaType] - sortOrder[b.areaType]);

    const colors = {
      URBAN: 'rgba(59, 130, 246, 0.8)',
      SUBURBAN: 'rgba(168, 85, 247, 0.8)',
      RURAL: 'rgba(34, 197, 94, 0.8)',
      UNKNOWN: 'rgba(156, 163, 175, 0.8)',
    };

    return {
      labels: sorted.map((ur) => ur.areaType),
      datasets: [
        {
          data: sorted.map((ur) => parseInt(ur.totalCompletions)),
          backgroundColor: sorted.map((ur) => colors[ur.areaType]),
          borderWidth: 2,
          borderColor: '#fff',
        },
      ],
    };
  }, [urbanRural]);

  const sdgByLocationChartData = useMemo(() => {
    if (!sdgByLocation.length) return null;

    // Group by location
    const locationMap = {};
    sdgByLocation.forEach((item) => {
      if (!locationMap[item.location]) {
        locationMap[item.location] = {};
      }
      locationMap[item.location][item.sdgNumber] = {
        count: parseInt(item.completionCount),
        color: item.sdgColor || '#0072CE',
      };
    });

    const locations = Object.keys(locationMap);
    const allSDGs = [...new Set(sdgByLocation.map((item) => item.sdgNumber))].sort((a, b) => a - b);

    // Create dataset for each SDG
    const datasets = allSDGs.map((sdgNum) => {
      const sdgItem = sdgByLocation.find((item) => item.sdgNumber === sdgNum);
      return {
        label: `SDG ${sdgNum}`,
        data: locations.map((loc) => locationMap[loc][sdgNum]?.count || 0),
        backgroundColor: sdgItem?.sdgColor || '#0072CE',
        borderWidth: 1,
        borderColor: '#fff',
      };
    });

    return {
      labels: locations.map((loc) => loc.substring(0, 25) + '...'),
      datasets,
    };
  }, [sdgByLocation]);

  // Get regional comparison chart data
  const regionalComparisonChartData = useMemo(() => {
    if (!regionalData.length) return null;

    const filteredData =
      selectedRegion === 'all'
        ? regionalData
        : regionalData.filter((r) => r.region === selectedRegion);

    if (!filteredData.length) return null;

    const regionColors = {
      'North America': 'rgba(59, 130, 246, 0.8)',
      'South America': 'rgba(34, 197, 94, 0.8)',
      Europe: 'rgba(168, 85, 247, 0.8)',
      Asia: 'rgba(251, 146, 60, 0.8)',
      Africa: 'rgba(234, 179, 8, 0.8)',
      Oceania: 'rgba(20, 184, 166, 0.8)',
      Other: 'rgba(156, 163, 175, 0.8)',
    };

    return {
      labels: filteredData.map((r) => r.region),
      datasets: [
        {
          label: 'Total Completions',
          data: filteredData.map((r) => r.completions),
          backgroundColor: filteredData.map((r) => regionColors[r.region] || regionColors['Other']),
          borderWidth: 2,
          borderColor: '#fff',
        },
      ],
    };
  }, [regionalData, selectedRegion]);

  // Get filtered regional data for display
  const filteredRegionalData = useMemo(() => {
    if (selectedRegion === 'all') return regionalData;
    return regionalData.filter((r) => r.region === selectedRegion);
  }, [regionalData, selectedRegion]);

  if (loading) {
    return (
      <div className="space-y-6">
        <SkeletonCard lines={3} height="h-64" />
        <SkeletonCard lines={4} height="h-40" />
        <SkeletonCard lines={4} height="h-40" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SkeletonCard lines={3} height="h-40" />
          <SkeletonCard lines={3} height="h-40" />
        </div>
        <SkeletonCard lines={4} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <p className="text-red-600">Error: {error}</p>
        <button
          onClick={fetchGeographicData}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Global Impact Map */}
      {locationMapData.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6 relative">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Global SDG Impact Map</h2>
          <p className="text-sm text-gray-600 mb-4">
            Interactive world map showing SDG actions by country. Darker colors indicate higher
            activity.
          </p>
          {isNerdMode && (
            <NerdPanel
              info={{
                title: 'Global SDG Impact Map',
                endpoint: '/api/dashboard/top-locations',
                params: { limit: 100 },
                description:
                  'Fetches top 100 locations by completion count — used by WorldMapChart to shade countries.',
                sql: `SELECT
  u.location,
  COUNT(uc.id)           AS completion_count,
  COUNT(DISTINCT uc.userId) AS unique_users,
  SUM(uc.quantity)       AS total_impact
FROM "UserChallenge" uc
JOIN "User" u ON u.id = uc.userId
WHERE uc.completed = true
  AND u.location IS NOT NULL
  AND u.location <> ''
GROUP BY u.location
ORDER BY completion_count DESC
LIMIT $1`,
                sqlParams: [100],
              }}
              responseTime={nerdStats.locations?.responseTime}
              rowCount={nerdStats.locations?.rowCount}
              cacheHeader="public, max-age=300, stale-while-revalidate=3600"
            />
          )}
          <WorldMapChart locationData={locationMapData} />
          <div className="mt-4 flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center space-x-2">
              <span className="w-8 h-3 bg-gray-200 rounded"></span>
              <span>No Data</span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <span
                  className="w-8 h-3 rounded"
                  style={{ backgroundColor: 'rgba(59, 130, 246, 0.3)' }}
                ></span>
                <span>Low Activity</span>
              </div>
              <div className="flex items-center space-x-2">
                <span
                  className="w-8 h-3 rounded"
                  style={{ backgroundColor: 'rgba(59, 130, 246, 0.8)' }}
                ></span>
                <span>High Activity</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Regional Comparison - NEW */}
      {regionalComparisonChartData && (
        <div className="bg-white rounded-lg shadow-md p-6 relative">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-4">
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">📍 Regional Impact Analysis</h2>
              <p className="text-sm text-gray-600">
                Compare SDG challenge activity across different world regions
              </p>
            </div>
            {isNerdMode && (
              <NerdPanel
                info={{
                  title: 'Regional Impact Analysis',
                  endpoint: '/api/dashboard/top-locations (client-side grouping)',
                  params: { limit: 100 },
                  description:
                    'Derived client-side from top-locations data. Countries are mapped to continents and aggregated in the browser — no separate API call.',
                  sql: `-- No separate query: regions are computed in the browser
-- from the same /api/dashboard/top-locations response (limit=100).
-- Country → continent mapping is applied via countryToContinentMap,
-- then aggregated by continent:
--   completions = SUM(completion_count)
--   users       = SUM(unique_users)
--   countries   = COUNT(DISTINCT extractCountry(location))`,
                  sqlParams: [],
                }}
                responseTime={nerdStats.locations?.responseTime}
                rowCount={nerdStats.locations?.rowCount}
                cacheHeader="public, max-age=300, stale-while-revalidate=3600"
              />
            )}

            {/* Region Selector */}
            <div className="flex items-center gap-2">
              <label htmlFor="geo-region" className="text-sm font-medium text-gray-700">
                View Region:
              </label>
              <select
                id="geo-region"
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Regions</option>
                {regionalData.map((region) => (
                  <option key={region.region} value={region.region}>
                    {region.region}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Regional Map Visualization */}
          <div className="mb-6">
            <HighchartsRegionalMap
              locationData={locationMapData}
              selectedRegion={selectedRegion}
              onRegionClick={(region) => setSelectedRegion(region)}
            />
          </div>

          {/* Regional Statistics Cards */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredRegionalData.map((region) => {
              const regionIcons = {
                'North America': '🌎',
                'South America': '🌎',
                Europe: '🌍',
                Asia: '🌏',
                Africa: '🌍',
                Oceania: '🌏',
                Other: '🌐',
              };

              return (
                <div
                  key={region.region}
                  className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-lg"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl">{regionIcons[region.region]}</span>
                      <span className="font-bold text-gray-900">{region.region}</span>
                    </div>
                    <span className="text-2xl font-bold text-blue-600">
                      {region.completions.toLocaleString()}
                    </span>
                  </div>
                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Countries:</span>
                      <span className="font-semibold text-gray-900">{region.countries}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Locations:</span>
                      <span className="font-semibold text-gray-900">{region.locations}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Users:</span>
                      <span className="font-semibold text-gray-900">
                        {region.users.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-blue-200">
                      <span className="text-gray-600">Avg per Location:</span>
                      <span className="font-semibold text-blue-600">
                        {region.avgCompletionsPerLocation}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary Footer */}
          {selectedRegion === 'all' && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-700">
                <strong>Global Reach:</strong> SDG challenges are being completed across{' '}
                <span className="font-bold text-blue-600">{regionalData.length}</span> major
                regions,{' '}
                <span className="font-bold text-blue-600">
                  {regionalData.reduce((sum, r) => sum + r.countries, 0)}
                </span>{' '}
                countries, and{' '}
                <span className="font-bold text-blue-600">
                  {regionalData.reduce((sum, r) => sum + r.locations, 0)}
                </span>{' '}
                locations worldwide.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Top Locations by Activity */}
      {topLocationsChartData && (
        <div className="bg-white rounded-lg shadow-md p-6 relative">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Top Locations by Activity</h2>
          <p className="text-sm text-gray-600 mb-4">
            Cities and regions with the most challenge completions
          </p>
          {isNerdMode && (
            <NerdPanel
              info={{
                title: 'Top Locations by Activity',
                endpoint: '/api/dashboard/top-locations',
                params: { limit: 100 },
                description:
                  'Same response as the map — top 15 rows are sliced client-side for this bar chart.',
                sql: `SELECT
  u.location,
  COUNT(uc.id)               AS completion_count,
  COUNT(DISTINCT uc.userId) AS unique_users,
  SUM(uc.quantity)           AS total_impact
FROM "UserChallenge" uc
JOIN "User" u ON u.id = uc.userId
WHERE uc.completed = true
  AND u.location IS NOT NULL
  AND u.location <> ''
GROUP BY u.location
ORDER BY completion_count DESC
LIMIT $1`,
                sqlParams: [100],
              }}
              responseTime={nerdStats.locations?.responseTime}
              rowCount={topLocations.length}
              cacheHeader="public, max-age=300, stale-while-revalidate=3600"
            />
          )}
          <div style={{ height: '400px' }}>
            <BarChart
              data={topLocationsChartData}
              title=""
              options={{
                indexAxis: 'y',
                scales: {
                  x: {
                    beginAtZero: true,
                  },
                },
              }}
            />
          </div>
          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            {topLocations.slice(0, 4).map((loc) => (
              <div key={loc.location} className="p-3 bg-blue-50 rounded">
                <div className="text-xs text-blue-600 font-medium truncate">{loc.location}</div>
                <div className="text-2xl font-bold text-blue-700">{loc.totalCompletions}</div>
                <div className="text-xs text-gray-500">{loc.userCount} users</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Urban vs Rural Participation */}
      {urbanRuralChartData && (
        <div className="bg-white rounded-lg shadow-md p-6 relative">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Urban vs Rural Participation</h2>
          <p className="text-sm text-gray-600 mb-4">
            Distribution of challenge completions across urban, suburban, and rural areas
          </p>
          {isNerdMode && (
            <NerdPanel
              info={{
                title: 'Urban vs Rural Participation',
                endpoint: '/api/analytics/urban-rural-participation',
                params: {},
                description:
                  'Classifies user locations into URBAN/SUBURBAN/RURAL using keyword matching on the location string.',
                sql: `SELECT
  CASE
    WHEN LOWER(u.location) ~ '(city|metro|downtown|urban|cbd)'
      THEN 'URBAN'
    WHEN LOWER(u.location) ~ '(suburb|town|village|county|district)'
      THEN 'SUBURBAN'
    WHEN LOWER(u.location) ~ '(rural|farm|countryside|remote)'
      THEN 'RURAL'
    ELSE 'UNKNOWN'
  END                              AS area_type,
  COUNT(DISTINCT u.id)             AS total_users,
  COUNT(DISTINCT u.location)       AS location_count,
  COUNT(DISTINCT c.id)             AS total_challenges,
  COUNT(uc.id)                     AS total_completions,
  ROUND(AVG(uc.quantity), 1)       AS avg_impact_per_location
FROM "User" u
JOIN "UserChallenge" uc ON uc.userId = u.id AND uc.completed = true
JOIN "Challenge" c       ON c.id = uc.challengeId
WHERE u.location IS NOT NULL
GROUP BY area_type
ORDER BY total_completions DESC`,
                sqlParams: [],
              }}
              responseTime={nerdStats.urbanRural?.responseTime}
              rowCount={nerdStats.urbanRural?.rowCount}
              cacheHeader="public, max-age=300, stale-while-revalidate=3600"
            />
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Doughnut Chart */}
            <div style={{ height: '300px' }}>
              <DoughnutChart
                data={urbanRuralChartData}
                title=""
                options={{
                  plugins: {
                    legend: {
                      position: 'bottom',
                    },
                  },
                }}
              />
            </div>

            {/* Comparison Cards */}
            <div className="space-y-3">
              {urbanRural.map((area) => {
                const icons = {
                  URBAN: '🏙️',
                  SUBURBAN: '🏘️',
                  RURAL: '🌾',
                  UNKNOWN: '❓',
                };
                const colors = {
                  URBAN: 'blue',
                  SUBURBAN: 'purple',
                  RURAL: 'green',
                  UNKNOWN: 'gray',
                };
                const color = colors[area.areaType] || 'gray';

                return (
                  <div
                    key={area.areaType}
                    className={`p-4 bg-${color}-50 border border-${color}-200 rounded-lg`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <span className="text-2xl">{icons[area.areaType]}</span>
                        <span className={`font-bold text-${color}-700`}>{area.areaType}</span>
                      </div>
                      <span className={`text-2xl font-bold text-${color}-700`}>
                        {area.totalCompletions}
                      </span>
                    </div>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Locations:</span>
                        <span className="font-semibold">{area.locationCount}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Users:</span>
                        <span className="font-semibold">{area.totalUsers}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Challenges:</span>
                        <span className="font-semibold">{area.totalChallenges}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Avg Impact/Location:</span>
                        <span className="font-semibold">{area.avgImpactPerLocation}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SDG Focus by Geography */}
      {sdgByLocationChartData && (
        <div className="bg-white rounded-lg shadow-md p-6 relative">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            SDG Focus by Geography (Top 10 Locations)
          </h2>
          <p className="text-sm text-gray-600 mb-4">
            Which SDGs are most actively addressed in different locations
          </p>
          {isNerdMode && (
            <NerdPanel
              info={{
                title: 'SDG Focus by Geography',
                endpoint: '/api/analytics/sdg-focus-by-geography',
                params: { limit: 10 },
                description:
                  'Returns one row per location+SDG pair for the top N locations by total completions.',
                sql: `WITH top_locations AS (
  SELECT u.location, COUNT(uc.id) AS total
  FROM "UserChallenge" uc
  JOIN "User" u ON u.id = uc.userId
  WHERE uc.completed = true AND u.location IS NOT NULL
  GROUP BY u.location
  ORDER BY total DESC
  LIMIT $1
)
SELECT
  u.location,
  s.sdgNumber,
  s.name  AS sdg_name,
  s.color AS sdg_color,
  COUNT(uc.id) AS completion_count
FROM "UserChallenge" uc
JOIN "User" u ON u.id = uc.userId
JOIN "Challenge" c ON c.id = uc.challengeId
JOIN "ChallengeSdgMapping" m ON m.challengeId = c.id AND m.is_primary = true
JOIN "SDG" s ON s.id = m.sdgId
WHERE uc.completed = true
  AND u.location IN (SELECT location FROM top_locations)
GROUP BY u.location, s.sdgNumber, s.name, s.color
ORDER BY u.location, s.sdgNumber`,
                sqlParams: [10],
              }}
              responseTime={nerdStats.sdgByLoc?.responseTime}
              rowCount={nerdStats.sdgByLoc?.rowCount}
              cacheHeader="public, max-age=300, stale-while-revalidate=3600"
            />
          )}
          <div style={{ height: '400px' }}>
            <BarChart
              data={sdgByLocationChartData}
              title=""
              options={{
                plugins: {
                  legend: {
                    display: true,
                    position: 'bottom',
                    labels: {
                      boxWidth: 12,
                      font: {
                        size: 10,
                      },
                    },
                  },
                },
                scales: {
                  x: {
                    stacked: true,
                  },
                  y: {
                    stacked: true,
                  },
                },
              }}
            />
          </div>
          <div className="mt-4">
            <p className="text-xs text-gray-500">
              Stacked bars show which SDGs are prioritized in each location. Colors represent
              different SDGs.
            </p>
          </div>
        </div>
      )}

      {/* SDG Diversity by Location */}
      {sdgDiversity.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6 relative">
          <h2 className="text-xl font-bold text-gray-900 mb-4">SDG Diversity by Location</h2>
          <p className="text-sm text-gray-600 mb-4">
            How many different SDGs each location addresses (out of 17 total)
          </p>
          {isNerdMode && (
            <NerdPanel
              info={{
                title: 'SDG Diversity by Location',
                endpoint: '/api/analytics/sdg-diversity-by-location',
                params: { limit: 15 },
                description:
                  'Counts distinct SDGs addressed per location and calculates coverage percentage out of 17.',
                sql: `SELECT
  u.location,
  COUNT(DISTINCT s.sdgNumber)          AS sdg_diversity,
  ROUND(
    COUNT(DISTINCT s.sdgNumber) * 100.0 / 17, 1
  )                                     AS coverage_percentage,
  STRING_AGG(
    DISTINCT s.sdgNumber::text,
    ', ' ORDER BY s.sdgNumber::text
  )                                     AS sdg_numbers,
  COUNT(uc.id)                          AS total_completions,
  COUNT(DISTINCT uc.userId)            AS unique_users
FROM "UserChallenge" uc
JOIN "User" u ON u.id = uc.userId
JOIN "Challenge" c ON c.id = uc.challengeId
JOIN "ChallengeSdgMapping" m ON m.challengeId = c.id AND m.is_primary = true
JOIN "SDG" s ON s.id = m.sdgId
WHERE uc.completed = true
  AND u.location IS NOT NULL
  AND u.location <> ''
GROUP BY u.location
ORDER BY sdg_diversity DESC, total_completions DESC
LIMIT $1`,
                sqlParams: [15],
              }}
              responseTime={nerdStats.sdgDiversity?.responseTime}
              rowCount={nerdStats.sdgDiversity?.rowCount}
              cacheHeader="public, max-age=300, stale-while-revalidate=3600"
            />
          )}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rank
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    SDG Coverage
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Completions
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Users
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {sdgDiversity.map((loc, idx) => (
                  <tr key={loc.location} className="hover:bg-gray-50">
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className="text-lg font-bold text-gray-900">#{idx + 1}</span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-sm font-medium text-gray-900">{loc.location}</div>
                      <div className="text-xs text-gray-500">SDGs: {loc.sdgNumbers}</div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center space-x-2">
                        <div className="flex-1">
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${
                                parseFloat(loc.coveragePercentage) >= 75
                                  ? 'bg-green-600'
                                  : parseFloat(loc.coveragePercentage) >= 50
                                    ? 'bg-blue-600'
                                    : parseFloat(loc.coveragePercentage) >= 25
                                      ? 'bg-yellow-600'
                                      : 'bg-red-600'
                              }`}
                              style={{ width: `${loc.coveragePercentage}%` }}
                            ></div>
                          </div>
                        </div>
                        <span className="text-sm font-semibold text-gray-700 whitespace-nowrap">
                          {loc.sdgDiversity}/17 ({loc.coveragePercentage}%)
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-right whitespace-nowrap">
                      <span className="text-sm font-semibold text-blue-600">
                        {loc.totalCompletions}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right whitespace-nowrap">
                      <span className="text-sm text-gray-900">{loc.uniqueUsers}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default GeographicTab;
