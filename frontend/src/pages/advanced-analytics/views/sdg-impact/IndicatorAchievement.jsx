// AI indicator-mapping engine — indicator-level impact rollup.
import React, { useState } from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import { SDG_NAMES } from '../../../../utils/constants';
import StatCard from '../../../../components/advanced-analytics/cards/StatCard';
import ChartCard from '../../../../components/advanced-analytics/cards/ChartCard';
import ThemedDoughnutChart from '../../../../components/advanced-analytics/charts/ThemedDoughnutChart';
import LoadingState from '../../../../components/advanced-analytics/common/LoadingState';
import ErrorState from '../../../../components/advanced-analytics/common/ErrorState';
import EmptyState from '../../../../components/advanced-analytics/common/EmptyState';
import NerdPanel from '../../../../components/common/NerdPanel';
import useNerdStats from '../../../../hooks/useNerdStats';
import InsightStrip from '../../../../components/advanced-analytics/common/InsightStrip';
import ViewHeader from '../../../../components/advanced-analytics/common/ViewHeader';
import SectionCard from '../../../../components/advanced-analytics/common/SectionCard';
import { useAnalyticsView } from '../../../../hooks/useAnalyticsView';

/**
 * Indicator Achievement View
 * Rolls citizen actions up to the specific UN indicator each challenge is
 * mapped to — the payoff of the AI indicator-mapping engine. Also surfaces
 * WHERE each mapping came from (expert vs AI classifier).
 */
const n = (v) => Number(v) || 0;

const IndicatorAchievement = () => {
  const { colors, isDark } = useTheme();
  const { isNerdMode } = useNerdStats();
  const [selectedSDG, setSelectedSDG] = useState(null);
  const [selectedSource, setSelectedSource] = useState('all'); // all | expert | ai

  const {
    loading,
    error,
    data: rows,
    nerdStats,
    refetch,
  } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const response = await analyticsAPI.getSDGIndicatorAchievement();
    const elapsed = Date.now() - t0;
    return {
      data: response.data || [],
      nerdStats: {
        achievement: { responseTime: elapsed, rowCount: (response.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading indicator achievement data..." />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!rows || rows.length === 0)
    return (
      <EmptyState
        title="No Indicator Mappings Yet"
        message="Import the CoGs action map and run the AI classifier to map challenges to UN indicators."
      />
    );

  const sourceOf = (r) => (r.hasExpertMapping ? 'expert' : r.hasAiMapping ? 'ai' : 'none');

  const filtered = rows.filter((r) => {
    const sdgMatch = selectedSDG === null || n(r.sdgNumber) === selectedSDG;
    const srcMatch = selectedSource === 'all' || sourceOf(r) === selectedSource;
    return sdgMatch && srcMatch;
  });

  const total = rows.length;
  const expertCount = rows.filter((r) => r.hasExpertMapping).length;
  const aiCount = rows.filter((r) => r.hasAiMapping && !r.hasExpertMapping).length;
  const totalCompletions = rows.reduce((s, r) => s + n(r.totalCompletions), 0);
  const totalChallenges = rows.reduce((s, r) => s + n(r.totalChallenges), 0);

  const sourceDistribution = {
    labels: ['Expert-mapped', 'AI-mapped'],
    datasets: [
      {
        data: [expertCount, aiCount],
        backgroundColor: isDark ? ['#14b8a6', '#8b5cf6'] : ['#0d9488', '#7c3aed'],
      },
    ],
  };

  const sourceBadge = (r) => {
    const src = sourceOf(r);
    if (src === 'expert')
      return (
        <span
          className={`px-2 py-1 rounded-full text-xs font-semibold ${isDark ? 'bg-teal-500/20 text-teal-300' : 'bg-teal-100 text-teal-700'}`}
        >
          Expert
        </span>
      );
    if (src === 'ai')
      return (
        <span
          className={`px-2 py-1 rounded-full text-xs font-semibold ${isDark ? 'bg-violet-500/20 text-violet-300' : 'bg-violet-100 text-violet-700'}`}
        >
          ✨ AI
        </span>
      );
    return <span className={`text-xs ${colors.textMuted}`}>—</span>;
  };

  const getProgressBar = (percentage) => {
    let barColor;
    if (percentage >= 75) barColor = isDark ? 'bg-green-500' : 'bg-green-600';
    else if (percentage >= 50) barColor = isDark ? 'bg-teal-500' : 'bg-teal-600';
    else if (percentage >= 25) barColor = isDark ? 'bg-amber-500' : 'bg-amber-600';
    else barColor = isDark ? 'bg-gray-500' : 'bg-gray-600';
    return (
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
        <div
          className={`${barColor} h-2.5 rounded-full transition-all duration-300`}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <ViewHeader
        title="Indicator Achievement"
        subtitle="Citizen actions rolled up to the specific UN indicator each challenge is mapped to"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          label="Mapped Indicators"
          value={total.toLocaleString()}
          icon="📏"
          description="UN indicators with ≥1 challenge"
        />
        <StatCard
          label="Expert-mapped"
          value={expertCount.toLocaleString()}
          icon="🧑‍🔬"
          description="From the CoGs action map"
        />
        <StatCard
          label="AI-mapped"
          value={aiCount.toLocaleString()}
          icon="✨"
          description="Chosen by the classifier"
        />
        <StatCard
          label="Total Completions"
          value={totalCompletions.toLocaleString()}
          icon="✅"
          description={`across ${totalChallenges} challenge mappings`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Mapping Provenance"
          subtitle="How each challenge→indicator link was assigned — expert (CoGs action map) vs the AI classifier. This is the engine's contribution made visible."
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Indicator Mapping Provenance',
                  endpoint: '/api/analytics/sdg/indicator-achievement',
                  params: {},
                  description:
                    'Indicators grouped from ChallengeSdgMapping.indicatorId, tagged by indicatorSource (EDITOR=expert, AI=classifier).',
                  sql: `SELECT i."indicatorNumber", i."description",
  BOOL_OR(m."indicatorSource" = 'AI')     AS has_ai_mapping,
  BOOL_OR(m."indicatorSource" = 'EDITOR') AS has_expert_mapping,
  COUNT(DISTINCT m."challengeId")         AS total_challenges
FROM "Indicator" i
LEFT JOIN "ChallengeSdgMapping" m ON m."indicatorId" = i."id"
GROUP BY i."id", i."indicatorNumber", i."description"
HAVING COUNT(DISTINCT m."challengeId") > 0
ORDER BY i."indicatorNumber"`,
                  sqlParams: [],
                }}
                responseTime={nerdStats.achievement?.responseTime}
                rowCount={nerdStats.achievement?.rowCount}
                cacheHeader="no-store"
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                {
                  icon: '🧑‍🔬',
                  label: 'Expert baseline:',
                  value: `${expertCount} indicators mapped by hand`,
                  signal: 'positive',
                },
                {
                  icon: '✨',
                  label: 'AI-extended:',
                  value: `${aiCount} indicators the classifier added`,
                  signal: aiCount > 0 ? 'positive' : 'neutral',
                },
                {
                  icon: '🎯',
                  label: 'Why it matters:',
                  value: 'Every mapped indicator is a UN-standard unit actions can roll up into',
                  signal: 'info',
                },
              ]}
            />
          }
        >
          <ThemedDoughnutChart
            data={sourceDistribution}
            options={{ plugins: { legend: { position: 'bottom' } } }}
          />
        </ChartCard>

        <SectionCard>
          <div className="flex items-start space-x-4">
            <div className="text-3xl">🧭</div>
            <div>
              <h4 className={`font-semibold ${colors.textPrimary} mb-2`}>
                From action to UN indicator
              </h4>
              <p className={`text-sm ${colors.textSecondary} mb-3`}>
                Each challenge is anchored to a specific UN indicator (e.g.{' '}
                <span className="font-mono">13.2.2</span>), turning a grassroots action into a
                measurable contribution toward the global framework. UN indicators measure national
                outcomes, so this is <em>contribution alignment</em>, not direct measurement.
              </p>
              <ul className={`text-sm ${colors.textSecondary} space-y-1 list-disc list-inside`}>
                <li>
                  <strong>Expert</strong> — indicator taken from the CoGs action map
                </li>
                <li>
                  <strong>✨ AI</strong> — indicator chosen by the classifier from the UN inventory
                </li>
              </ul>
            </div>
          </div>
        </SectionCard>
      </div>

      <SectionCard title="Filter Indicators">
        <div className="flex flex-wrap gap-4">
          <div>
            <label className={`block text-sm font-medium ${colors.textSecondary} mb-2`}>
              Filter by SDG
            </label>
            <select
              value={selectedSDG || 'all'}
              onChange={(e) =>
                setSelectedSDG(e.target.value === 'all' ? null : parseInt(e.target.value))
              }
              className={`px-4 py-2 rounded-lg ${isDark ? 'bg-slate-700 text-white' : 'bg-gray-100 text-gray-900'}`}
            >
              <option value="all">All SDGs</option>
              {Array.from({ length: 17 }, (_, i) => i + 1).map((num) => (
                <option key={num} value={num}>
                  SDG {num}: {SDG_NAMES[num]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={`block text-sm font-medium ${colors.textSecondary} mb-2`}>
              Filter by Source
            </label>
            <select
              value={selectedSource}
              onChange={(e) => setSelectedSource(e.target.value)}
              className={`px-4 py-2 rounded-lg ${isDark ? 'bg-slate-700 text-white' : 'bg-gray-100 text-gray-900'}`}
            >
              <option value="all">All Sources</option>
              <option value="expert">Expert-mapped</option>
              <option value="ai">AI-mapped</option>
            </select>
          </div>
        </div>
        <p className={`text-sm ${colors.textMuted} mt-3`}>
          Showing {filtered.length} of {total} indicators
        </p>
      </SectionCard>

      <SectionCard title="Indicator Details">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className={`border-b ${isDark ? 'border-slate-700' : 'border-gray-200'}`}>
                <th className={`text-left py-3 px-4 ${colors.textPrimary}`}>SDG</th>
                <th className={`text-left py-3 px-4 ${colors.textPrimary}`}>Indicator</th>
                <th className={`text-left py-3 px-4 ${colors.textPrimary}`}>Description</th>
                <th className={`text-center py-3 px-4 ${colors.textPrimary}`}>Source</th>
                <th className={`text-center py-3 px-4 ${colors.textPrimary}`}>Progress</th>
                <th className={`text-right py-3 px-4 ${colors.textPrimary}`}>Challenges</th>
                <th className={`text-right py-3 px-4 ${colors.textPrimary}`}>Completions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length > 0 ? (
                filtered.map((r) => (
                  <tr
                    key={`${r.sdgNumber}-${r.indicatorNumber}`}
                    className={`border-b ${isDark ? 'border-slate-700/50' : 'border-gray-100'}`}
                  >
                    <td className={`py-3 px-4 font-semibold ${colors.textPrimary}`}>
                      <div className="flex items-center space-x-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: r.sdgColor || '#ccc' }}
                        ></div>
                        <span>SDG {n(r.sdgNumber)}</span>
                      </div>
                    </td>
                    <td className={`py-3 px-4 font-mono text-sm ${colors.textPrimary}`}>
                      {r.indicatorNumber}
                    </td>
                    <td className={`py-3 px-4 text-sm ${colors.textSecondary}`}>
                      {r.indicatorDescription && r.indicatorDescription.length > 90
                        ? `${String(r.indicatorDescription).substring(0, 90)}...`
                        : r.indicatorDescription || 'N/A'}
                    </td>
                    <td className="py-3 px-4 text-center">{sourceBadge(r)}</td>
                    <td className="py-3 px-4">
                      <div className="flex flex-col items-center space-y-1">
                        <div className="w-full max-w-[130px]">
                          {getProgressBar(n(r.progressPercentage))}
                        </div>
                        <span className={`text-xs ${colors.textMuted}`}>
                          {n(r.progressPercentage).toFixed(0)}%
                        </span>
                      </div>
                    </td>
                    <td className={`py-3 px-4 text-right ${colors.textPrimary}`}>
                      {n(r.totalChallenges).toLocaleString()}
                    </td>
                    <td className={`py-3 px-4 text-right ${colors.textPrimary}`}>
                      {n(r.totalCompletions).toLocaleString()}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className={`py-8 text-center ${colors.textMuted}`}>
                    No indicators match the selected filters
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
};

export default IndicatorAchievement;
