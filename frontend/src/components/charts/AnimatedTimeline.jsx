import React, { useState, useEffect, useRef, useMemo } from 'react';
import Highcharts from 'highcharts';
import HighchartsReactLib from 'highcharts-react-official';
// Vite 8 / CJS interop: the default export may be wrapped in a .default property
const HighchartsReact = HighchartsReactLib.default || HighchartsReactLib;

/**
 * AnimatedTimeline Component
 * Shows data evolution over time with play/pause animation controls
 * Author: Nishitha Thatha Anil
 */
const AnimatedTimeline = ({ timelineData, title = 'Activity Over Time' }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [speed, setSpeed] = useState(200); // Faster default for smoother animation
  const chartRef = useRef(null);
  const intervalRef = useRef(null);

  const hasData = timelineData && timelineData.length > 0;
  const currentPeriod = hasData ? timelineData[currentIndex] : null;

  // Pre-calculate Y-axis ranges from all data (to avoid rescaling) - memoized
  const { maxCompletions, maxImpact, allCategories } = useMemo(() => {
    if (!hasData) {
      return { maxCompletions: 10, maxImpact: 10, allCategories: [] };
    }

    const allCompletions = timelineData.map((d) => parseInt(d.completionCount) || 0);
    const allImpacts = timelineData.map((d) => parseInt(d.totalImpact) || 0);
    const categories = timelineData.map((d) =>
      new Date(d.timePeriod).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    );

    return {
      maxCompletions: Math.max(...allCompletions, 10),
      maxImpact: Math.max(...allImpacts, 10),
      allCategories: categories,
    };
  }, [hasData, timelineData]);

  // Memoize chart options to prevent recreation - use stable values only
  const chartOptions = useMemo(
    () => ({
      chart: {
        type: 'area',
        height: 400,
        animation: false,
        style: {
          fontFamily: 'inherit',
        },
      },
      title: {
        text: title,
        style: {
          fontSize: '18px',
          fontWeight: 'bold',
        },
      },
      xAxis: {
        categories: [], // Will be set imperatively
        title: {
          text: 'Time Period',
        },
        labels: {
          rotation: -45,
          style: {
            fontSize: '11px',
          },
          align: 'right',
        },
        tickmarkPlacement: 'on',
        startOnTick: true,
        endOnTick: true,
        showFirstLabel: true,
        showLastLabel: true,
      },
      yAxis: [
        {
          title: {
            text: 'Completions',
            style: {
              color: 'rgb(59, 130, 246)',
            },
          },
          labels: {
            style: {
              color: 'rgb(59, 130, 246)',
            },
          },
          min: 0,
          max: maxCompletions + Math.ceil(maxCompletions * 0.1),
          endOnTick: false,
          startOnTick: true,
        },
        {
          title: {
            text: 'Total Impact',
            style: {
              color: 'rgb(16, 185, 129)',
            },
          },
          labels: {
            style: {
              color: 'rgb(16, 185, 129)',
            },
          },
          min: 0,
          max: maxImpact + Math.ceil(maxImpact * 0.1),
          endOnTick: false,
          startOnTick: true,
          opposite: true,
        },
      ],
      plotOptions: {
        area: {
          animation: false,
          marker: {
            enabled: true,
            radius: 4,
            states: {
              hover: {
                radius: 6,
                lineWidth: 2,
              },
            },
          },
          lineWidth: 2,
        },
        series: {
          animation: false,
        },
      },
      series: [
        {
          name: 'Completions',
          data: [],
          color: 'rgb(59, 130, 246)',
          fillOpacity: 0.3,
          yAxis: 0,
        },
        {
          name: 'Total Impact',
          data: [],
          color: 'rgb(16, 185, 129)',
          fillOpacity: 0.3,
          yAxis: 1,
        },
      ],
      credits: {
        enabled: false,
      },
      legend: {
        enabled: true,
        align: 'center',
        verticalAlign: 'top',
      },
      tooltip: {
        shared: true,
        crosshairs: true,
      },
    }),
    [title, maxCompletions, maxImpact],
  ); // Removed allCategories dependency

  // Initialize chart categories once when chart is ready
  useEffect(() => {
    if (!chartRef.current || !chartRef.current.chart || !hasData || !allCategories.length) return;

    const chart = chartRef.current.chart;

    // Set categories once on initialization
    if (chart.xAxis[0].categories.length === 0) {
      chart.xAxis[0].setCategories(allCategories, false);
      chart.xAxis[0].setExtremes(0, allCategories.length - 1, false);
      chart.redraw(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chartRef.current, hasData, allCategories]);

  // Stop animation when component unmounts
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  // Handle play/pause
  useEffect(() => {
    if (isPlaying && hasData) {
      intervalRef.current = setInterval(() => {
        setCurrentIndex((prev) => {
          const next = prev + 1;
          if (next >= timelineData.length) {
            setIsPlaying(false);
            return timelineData.length - 1; // Stay at end
          }
          return next;
        });
      }, speed);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPlaying, speed, timelineData.length, hasData]);

  // Update chart data when currentIndex changes
  useEffect(() => {
    if (
      !chartRef.current ||
      !chartRef.current.chart ||
      !hasData ||
      !timelineData ||
      !timelineData.length
    ) {
      return;
    }

    const chart = chartRef.current.chart;

    // Ensure currentIndex is within bounds
    const safeIndex = Math.max(0, Math.min(currentIndex, timelineData.length - 1));

    // Create full data arrays with null values beyond currentIndex
    const completionsData = timelineData.map((d, idx) =>
      idx <= safeIndex ? parseInt(d.completionCount) || 0 : null,
    );
    const impactData = timelineData.map((d, idx) =>
      idx <= safeIndex ? parseInt(d.total_impact) || 0 : null,
    );

    // Only update if we have valid data
    if (completionsData.length > 0 && impactData.length > 0) {
      try {
        chart.series[0].setData(completionsData, false);
        chart.series[1].setData(impactData, false);
        chart.redraw(false);
      } catch (error) {
        console.error('Error updating chart:', error);
      }
    }
  }, [currentIndex, hasData, timelineData]);

  // Early return after all hooks
  if (!hasData) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <p className="text-gray-500 text-center">No timeline data available</p>
      </div>
    );
  }

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentIndex(0);
  };

  const handleSpeedChange = (newSpeed) => {
    setSpeed(newSpeed);
  };

  const handleSliderChange = (e) => {
    const newIndex = parseInt(e.target.value);
    setCurrentIndex(newIndex);
  };

  const progress = ((currentIndex + 1) / timelineData.length) * 100;

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      {/* Chart */}
      <div style={{ height: '400px' }}>
        <HighchartsReact highcharts={Highcharts} options={chartOptions} ref={chartRef} />
      </div>

      {/* Current Period Display */}
      <div className="mt-4 text-center">
        <div className="inline-block bg-blue-50 px-6 py-3 rounded-lg border-2 border-blue-200">
          <p className="text-sm text-blue-600 font-medium mb-1">Current Period</p>
          <p className="text-2xl font-bold text-blue-900">
            {new Date(currentPeriod.time_period).toLocaleDateString('en-US', {
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </p>
          <div className="flex justify-center gap-6 mt-2">
            <div>
              <span className="text-sm text-gray-600">Completions: </span>
              <span className="text-lg font-bold text-blue-600">
                {currentPeriod.completionCount}
              </span>
            </div>
            <div>
              <span className="text-sm text-gray-600">Impact: </span>
              <span className="text-lg font-bold text-green-600">
                {currentPeriod.totalImpact || 0}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="mt-6 space-y-4">
        {/* Progress Bar */}
        <div className="relative">
          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>Start</span>
            <span>{Math.round(progress)}%</span>
            <span>End</span>
          </div>
        </div>

        {/* Slider */}
        <input
          type="range"
          min="0"
          max={timelineData.length - 1}
          value={currentIndex}
          onChange={handleSliderChange}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
          style={{
            background: `linear-gradient(to right, #3B82F6 0%, #3B82F6 ${progress}%, #E5E7EB ${progress}%, #E5E7EB 100%)`,
          }}
        />

        {/* Button Controls */}
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={handleReset}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
            title="Reset to start"
          >
            ⏮ Reset
          </button>

          <button
            onClick={handlePlayPause}
            className={`px-6 py-3 rounded-lg font-bold text-white transition-all transform hover:scale-105 ${
              isPlaying ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {isPlaying ? '⏸ Pause' : '▶ Play'}
          </button>

          {/* Speed Control */}
          <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-lg">
            <span className="text-sm text-gray-600 font-medium">Speed:</span>
            <button
              onClick={() => handleSpeedChange(400)}
              className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                speed === 400
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-200'
              }`}
            >
              Slow
            </button>
            <button
              onClick={() => handleSpeedChange(200)}
              className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                speed === 200
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-200'
              }`}
            >
              Normal
            </button>
            <button
              onClick={() => handleSpeedChange(100)}
              className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                speed === 100
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-200'
              }`}
            >
              Fast
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnimatedTimeline;
