// @author Nishitha Thatha Anil
import { useState, useCallback, useEffect } from 'react';
import { analyticsAPI, userAPI } from '../../../../services/api';

/**
 * useUserPerformanceData
 *
 * Encapsulates all data-fetching and loading state for UserPerformanceDashboard.
 * Split into two phases so the page renders immediately with fast data, then
 * fills in slower analytics sections as they resolve.
 *
 * Phase 1 (fast ~5–25ms each): profile, rank, lifecycle, timeline, leaderboard, challenges
 * Phase 2 (slow): activity-scores (~44s on cold DB), percentiles (~280ms)
 */
export function useUserPerformanceData(user, isAuthenticated, authLoading) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [profile, setProfile] = useState(null);
  const [rankData, setRankData] = useState(null);
  const [activityScore, setActivityScore] = useState(null);
  const [activityLoading, setActivityLoading] = useState(true);
  const [lifecycle, setLifecycle] = useState(null);
  const [percentiles, setPercentiles] = useState(null);
  const [percentilesLoading, setPercentilesLoading] = useState(true);
  const [timeline, setTimeline] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [topChallenges, setTopChallenges] = useState([]);
  const [alertDismissed, setAlertDismissed] = useState(false);
  const [nerdStats, setNerdStats] = useState({});

  // ── Phase 1 — fast requests ─────────────────────────────────────────────────

  const fetchFast = useCallback(async () => {
    if (!user?.id) return;
    try {
      setLoading(true);
      setError(null);

      const t0 = Date.now();
      const [profileRes, rankRes, lifecycleRes, timelineRes, leaderboardRes, challengesRes] =
        await Promise.allSettled([
          userAPI.getProfile(user.id),
          analyticsAPI.getUserRank(user.id),
          analyticsAPI.getUserLifecycle({ userId: user.id }),
          analyticsAPI.getUserActivityTimeline(user.id, { interval: 'month', limit: 6 }),
          analyticsAPI.getUserLeaderboard({ limit: 10 }),
          analyticsAPI.getTopChallenges(10),
        ]);

      const elapsed = Date.now() - t0;
      setNerdStats({
        sdg: { responseTime: elapsed, rowCount: (challengesRes.value?.data || []).length },
        trend: { responseTime: elapsed, rowCount: (timelineRes.value?.data || []).length },
      });

      if (profileRes.status === 'fulfilled') setProfile(profileRes.value?.data || null);

      if (rankRes.status === 'fulfilled') setRankData(rankRes.value?.data || null);

      if (lifecycleRes.status === 'fulfilled') {
        const rows = lifecycleRes.value?.data || [];
        setLifecycle(Array.isArray(rows) ? rows[0] || null : null);
      }

      if (timelineRes.status === 'fulfilled') {
        const tl = timelineRes.value?.data || [];
        setTimeline(Array.isArray(tl) ? tl.reverse() : []);
      }

      if (leaderboardRes.status === 'fulfilled') setLeaderboard(leaderboardRes.value?.data || []);

      if (challengesRes.status === 'fulfilled') setTopChallenges(challengesRes.value?.data || []);
    } catch (err) {
      console.error('UserPerformanceDashboard fast-fetch error:', err);
      setError(err.message || 'Failed to load your performance data');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // ── Phase 2 — slow requests (fire-and-forget, each has its own spinner) ─────

  const fetchSlow = useCallback(async () => {
    if (!user?.id) return;

    analyticsAPI
      .getUserActivityScores({ userId: user.id })
      .then((res) => {
        const rows = res?.data || [];
        setActivityScore(Array.isArray(rows) ? rows[0] || null : null);
      })
      .catch((err) => console.error('activity-scores error:', err))
      .finally(() => setActivityLoading(false));

    analyticsAPI
      .getUserPercentileRankings({ userId: user.id })
      .then((res) => {
        const rows = res?.data || [];
        setPercentiles(Array.isArray(rows) ? rows[0] || null : null);
      })
      .catch((err) => console.error('percentiles error:', err))
      .finally(() => setPercentilesLoading(false));
  }, [user?.id]);

  // ── Trigger ─────────────────────────────────────────────────────────────────

  useEffect(() => {
    if (authLoading) return;
    if (isAuthenticated && user?.id) {
      fetchFast().then(() => fetchSlow());
    } else {
      setLoading(false);
      setActivityLoading(false);
      setPercentilesLoading(false);
    }
  }, [authLoading, isAuthenticated, user?.id, fetchFast, fetchSlow]);

  return {
    loading,
    error,
    profile,
    rankData,
    activityScore,
    activityLoading,
    lifecycle,
    percentiles,
    percentilesLoading,
    timeline,
    leaderboard,
    topChallenges,
    alertDismissed,
    setAlertDismissed,
    nerdStats,
  };
}
