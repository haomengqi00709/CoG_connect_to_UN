// @author Nishitha Thatha Anil
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSDGs } from '../context/SDGContext';
import { analyticsAPI, subscriptionAPI } from '../services/api';
import Card from '../components/common/Card';
import SkeletonCard from '../components/common/SkeletonCard';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import { formatNumber } from '../utils/formatters';
import { useToast } from '../components/common/Toast';

/**
 * SDG Explorer Page
 * Browse all 17 SDGs, view stats, and manage subscriptions.
 * Route: /sdg-explorer
 */
const SDGExplorer = () => {
  const navigate = useNavigate();
  const { sdgs, loadingSDGs } = useSDGs();
  const { user, isAuthenticated } = useAuth();
  const { show: showToast } = useToast();

  const [sdgStats, setSdgStats] = useState({}); // sdgNumber → stats
  const [subscriptions, setSubscriptions] = useState(new Set()); // set of sdgIds
  const [loadingStats, setLoadingStats] = useState(true);
  const [togglingId, setTogglingId] = useState(null); // sdgId being toggled
  const [search, setSearch] = useState('');

  // Load SDG stats + user subscriptions
  useEffect(() => {
    const load = async () => {
      try {
        const statsRes = await analyticsAPI.getTopSDGs(17);
        if (statsRes.success) {
          const map = {};
          for (const row of statsRes.data || []) {
            map[row.sdgNumber ?? row.sdg_number] = row;
          }
          setSdgStats(map);
        }
      } catch {
        // stats are optional — page still works without them
      } finally {
        setLoadingStats(false);
      }

      if (isAuthenticated && user) {
        try {
          const subRes = await subscriptionAPI.getOwn();
          if (subRes.success) {
            setSubscriptions(new Set((subRes.data || []).map((s) => s.sdgId)));
          }
        } catch {
          // subscriptions are optional
        }
      }
    };
    load();
  }, [isAuthenticated, user]);

  const toggleSubscription = async (sdgId) => {
    if (!isAuthenticated) {
      showToast('Sign in to subscribe to SDGs', 'warning');
      return;
    }
    setTogglingId(sdgId);
    const isSubscribed = subscriptions.has(sdgId);
    try {
      if (isSubscribed) {
        await subscriptionAPI.unsubscribe(sdgId);
        setSubscriptions((prev) => {
          const next = new Set(prev);
          next.delete(sdgId);
          return next;
        });
        showToast('Unsubscribed', 'info');
      } else {
        await subscriptionAPI.subscribe(sdgId);
        setSubscriptions((prev) => new Set([...prev, sdgId]));
        showToast("Subscribed! You'll get updates for this SDG.", 'success');
      }
    } catch (err) {
      showToast(err.message || 'Failed to update subscription', 'error');
    } finally {
      setTogglingId(null);
    }
  };

  const filtered = sdgs.filter((sdg) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return sdg.name.toLowerCase().includes(q) || String(sdg.sdgNumber).includes(q);
  });

  if (loadingSDGs) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 17 }).map((_, i) => (
            <SkeletonCard key={i} lines={4} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">SDG Explorer</h1>
        <p className="text-gray-600">
          Explore all 17 Sustainable Development Goals, track progress, and subscribe to the ones
          you care about.
        </p>
      </div>

      {/* Search + subscription count */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search goals by name or number…"
            className="w-full pl-4 pr-10 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          )}
        </div>
        {isAuthenticated && subscriptions.size > 0 && (
          <div className="flex items-center gap-2 px-4 py-2.5 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700 font-medium flex-shrink-0">
            🔔 {subscriptions.size} subscribed
          </div>
        )}
      </div>

      {/* SDG Grid */}
      {filtered.length === 0 ? (
        <Card className="text-center py-12">
          <div className="text-4xl mb-3">🔍</div>
          <p className="text-gray-600">No SDGs match "{search}"</p>
          <button
            onClick={() => setSearch('')}
            className="mt-3 text-blue-600 hover:underline text-sm"
          >
            Clear search
          </button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((sdg) => {
            const stats = sdgStats[sdg.sdgNumber] || {};
            const isSubscribed = subscriptions.has(sdg.id);
            const isToggling = togglingId === sdg.id;
            const challenges = Number(stats.totalChallenges ?? stats.total_challenges ?? 0);
            const completions = Number(
              stats.totalContributions ?? stats.total_contributions ?? stats.totalCompletions ?? 0,
            );

            return (
              <div key={sdg.id} className="relative group">
                {/* Subscription bell */}
                {isAuthenticated && (
                  <button
                    onClick={() => toggleSubscription(sdg.id)}
                    disabled={isToggling}
                    title={isSubscribed ? 'Unsubscribe' : 'Subscribe'}
                    className={`
                      absolute -top-2 -right-2 z-10 w-8 h-8 rounded-full shadow
                      flex items-center justify-center text-sm transition-all
                      ${
                        isSubscribed
                          ? 'bg-blue-500 text-white hover:bg-blue-600'
                          : 'bg-white border border-gray-200 text-gray-400 hover:border-blue-400 hover:text-blue-500 opacity-0 group-hover:opacity-100'
                      }
                      ${isToggling ? 'opacity-50 cursor-not-allowed' : ''}
                    `}
                  >
                    {isToggling ? '…' : isSubscribed ? '🔔' : '🔕'}
                  </button>
                )}

                {/* Card */}
                <button
                  type="button"
                  onClick={() => navigate(`/sdg/${sdg.id}`)}
                  className="w-full text-left bg-white rounded-lg shadow hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  style={{ borderTop: `4px solid ${sdg.color}` }}
                >
                  <div className="p-5">
                    {/* Number + icon */}
                    <div className="flex items-start justify-between mb-3">
                      <div
                        className="text-3xl font-black leading-none"
                        style={{ color: sdg.color }}
                      >
                        {sdg.sdgNumber}
                      </div>
                      <span className="text-2xl">{sdg.icon}</span>
                    </div>

                    {/* Name */}
                    <h3 className="text-sm font-bold text-gray-900 mb-1 leading-tight">
                      {sdg.name}
                    </h3>

                    {/* Description */}
                    <p className="text-xs text-gray-500 line-clamp-2 mb-4">{sdg.description}</p>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-2 pt-3 border-t border-gray-100">
                      <div>
                        <div className="text-xs text-gray-400">Challenges</div>
                        <div className="text-base font-bold" style={{ color: sdg.color }}>
                          {loadingStats ? '—' : formatNumber(challenges)}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-400">Completions</div>
                        <div className="text-base font-bold text-gray-800">
                          {loadingStats ? '—' : formatNumber(completions)}
                        </div>
                      </div>
                    </div>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SDGExplorer;
