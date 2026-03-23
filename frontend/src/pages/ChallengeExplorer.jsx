// @author Nishitha Thatha Anil
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Card from '../components/common/Card';
import SkeletonCard from '../components/common/SkeletonCard';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import { challengeAPI } from '../services/api';
import { useSDGs } from '../context/SDGContext';
import { formatNumber } from '../utils/formatters';

/**
 * Challenge Explorer Page
 * Browse, search, and filter challenges.
 * - All three filters (text, difficulty, SDG) fire a single debounced fetch.
 * - SDGs from SDGContext (no duplicate fetch).
 * - Challenge cards rendered as <button> for full keyboard accessibility.
 */
const ChallengeExplorer = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { sdgs } = useSDGs();

  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedDifficulty, setSelectedDifficulty] = useState(
    searchParams.get('difficulty') || '',
  );
  const [selectedSDG, setSelectedSDG] = useState(searchParams.get('sdg') || '');

  // Debounce timer ref — shared across all filter changes
  const debounceRef = useRef(null);

  // Validate the SDG filter once the SDG list loads — clear stale CUIDs
  // that no longer exist in the current database (e.g. after a DB reset).
  useEffect(() => {
    if (sdgs.length === 0 || !selectedSDG) return;
    const valid = sdgs.some((s) => s.id === selectedSDG);
    if (!valid) setSelectedSDG('');
  }, [sdgs]); // eslint-disable-line react-hooks/exhaustive-deps

  // Single effect handles all filter changes with 350ms debounce on text,
  // immediate fire on dropdown changes (no debounce needed there).
  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(
      () => {
        fetchChallenges(searchQuery, selectedDifficulty, selectedSDG);
      },
      searchQuery ? 350 : 0,
    );

    return () => clearTimeout(debounceRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, selectedDifficulty, selectedSDG]);

  const fetchChallenges = async (query, difficulty, sdg) => {
    try {
      setLoading(true);
      setError(null);

      // Sync active filters to URL
      const params = {};
      if (query) params.q = query;
      if (difficulty) params.difficulty = difficulty;
      if (sdg) params.sdg = sdg;
      setSearchParams(params, { replace: true });

      // Build API params
      const apiParams = {};
      if (difficulty) apiParams.difficulty = difficulty;
      if (sdg) apiParams.sdgId = sdg;

      let response;
      if (query.trim()) {
        response = await challengeAPI.search(query.trim());
      } else {
        response = await challengeAPI.getAll(apiParams);
      }

      if (response.success) {
        setChallenges(response.data || []);
      }
    } catch (err) {
      console.error('Error fetching challenges:', err);
      setError(err.message || 'Failed to load challenges');
    } finally {
      setLoading(false);
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedDifficulty('');
    setSelectedSDG('');
    // fetchChallenges will fire from the useEffect
  };

  const hasActiveFilters = searchQuery || selectedDifficulty || selectedSDG;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Challenge Explorer</h1>
        <p className="text-gray-600">
          Browse and search through available sustainability challenges
        </p>
      </div>

      {/* Search and Filters */}
      <Card className="mb-8">
        <div className="space-y-4">
          {/* Live search bar */}
          <div>
            <label
              htmlFor="challenge-search"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Search Challenges
            </label>
            <div className="relative">
              <input
                id="challenge-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Type to search by title, description, or code…"
                className="w-full pl-4 pr-10 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {/* Clear search icon */}
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  aria-label="Clear search"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              )}
            </div>
            <p className="text-xs text-gray-400 mt-1">Results update as you type</p>
          </div>

          {/* Dropdown filters */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="filter-difficulty"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Difficulty
              </label>
              <select
                id="filter-difficulty"
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Difficulties</option>
                <option value="VERY_EASY">Very Easy</option>
                <option value="EASY">Easy</option>
                <option value="MEDIUM">Medium</option>
                <option value="HARD">Hard</option>
                <option value="VERY_HARD">Very Hard</option>
              </select>
            </div>
            <div>
              <label htmlFor="filter-sdg" className="block text-sm font-medium text-gray-700 mb-2">
                SDG
              </label>
              <select
                id="filter-sdg"
                value={selectedSDG}
                onChange={(e) => setSelectedSDG(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All SDGs</option>
                {sdgs.map((sdg) => (
                  <option key={sdg.id} value={sdg.id}>
                    SDG {sdg.sdgNumber}: {sdg.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <Button
                type="button"
                onClick={clearFilters}
                variant="secondary"
                className="w-full"
                disabled={!hasActiveFilters}
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </div>

        {/* Active filter chips */}
        {hasActiveFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200 flex items-center gap-2 flex-wrap">
            <span className="text-sm font-medium text-gray-700">Active:</span>
            {searchQuery && <Badge variant="primary">"{searchQuery}"</Badge>}
            {selectedDifficulty && <Badge variant={selectedDifficulty}>{selectedDifficulty}</Badge>}
            {selectedSDG && (
              <Badge variant="default">
                {(() => {
                  const s = sdgs.find((x) => x.id === selectedSDG);
                  return s ? `SDG ${s.sdgNumber}: ${s.name}` : selectedSDG;
                })()}
              </Badge>
            )}
          </div>
        )}
      </Card>

      {/* Results count */}
      {!loading && (
        <p className="text-gray-600 mb-4">
          Showing <span className="font-semibold">{challenges.length}</span> challenge
          {challenges.length !== 1 ? 's' : ''}
        </p>
      )}

      {/* Error */}
      {error && (
        <Card className="bg-red-50 border border-red-200 mb-6">
          <p className="text-red-600">{error}</p>
          <Button
            onClick={() => fetchChallenges(searchQuery, selectedDifficulty, selectedSDG)}
            variant="secondary"
            className="mt-4"
          >
            Retry
          </Button>
        </Card>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} height="h-6" lines={5} />
          ))}
        </div>
      )}

      {/* Challenges grid — cards rendered as <button> for keyboard accessibility */}
      {!loading &&
        !error &&
        (challenges.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {challenges.map((challenge) => {
              // sdgNumbers / sdgNames come from vw_challenge_multi_sdg (camelCased by client)
              const sdgNums =
                challenge.sdgNumbers ?? (challenge.sdgNumber ? [challenge.sdgNumber] : []);
              const sdgObjs = sdgNums
                .map((num) => sdgs.find((s) => s.sdgNumber === num))
                .filter(Boolean);
              const primary = sdgObjs[0] ?? null;
              const secondaries = sdgObjs.slice(1);
              const borderColor = primary?.color || '#3b82f6';

              return (
                <button
                  key={challenge.challengeId || challenge.id}
                  type="button"
                  onClick={() => navigate(`/challenge/${challenge.challengeId || challenge.id}`)}
                  onKeyDown={(e) =>
                    e.key === 'Enter' &&
                    navigate(`/challenge/${challenge.challengeId || challenge.id}`)
                  }
                  className="text-left bg-white rounded-lg shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 w-full overflow-hidden"
                  style={{ borderTop: `4px solid ${borderColor}` }}
                >
                  <div className="p-6">
                    {/* Challenge code — top right */}
                    <div className="flex items-start justify-between mb-3 gap-2">
                      {/* SDG chips — primary + secondaries */}
                      <div className="flex flex-wrap gap-1 flex-1 min-w-0">
                        {primary && (
                          <span
                            className="text-xs font-semibold px-2 py-1 rounded-full text-white truncate max-w-[160px]"
                            style={{ backgroundColor: primary.color }}
                            title={`SDG ${primary.sdgNumber}: ${primary.name}`}
                          >
                            SDG {primary.sdgNumber}: {primary.name}
                          </span>
                        )}
                        {secondaries.map((s) => (
                          <span
                            key={s.sdgNumber}
                            className="text-xs font-semibold px-2 py-0.5 rounded-full text-white flex-shrink-0"
                            style={{ backgroundColor: s.color + 'cc' }} /* slightly transparent */
                            title={`SDG ${s.sdgNumber}: ${s.name}`}
                          >
                            SDG {s.sdgNumber}
                          </span>
                        ))}
                      </div>
                      <span className="text-xs font-mono text-gray-400 flex-shrink-0 mt-0.5">
                        {challenge.challengeCode || challenge.challenge_code}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{challenge.title}</h3>

                    {/* Description */}
                    <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                      {challenge.description}
                    </p>

                    {/* Difficulty badge */}
                    <div className="flex items-center gap-2 mb-4">
                      <Badge variant={challenge.difficulty}>{challenge.difficulty}</Badge>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100">
                      <div>
                        <div className="text-xs text-gray-500">Points</div>
                        <div className="text-lg font-bold" style={{ color: borderColor }}>
                          {formatNumber(challenge.points)}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500">Completions</div>
                        <div className="text-lg font-bold text-gray-900">
                          {formatNumber(challenge.completionCount || 0)}
                        </div>
                      </div>
                    </div>

                    {/* Tags */}
                    {challenge.tags?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-3">
                        {challenge.tags.slice(0, 3).map((tag, i) => (
                          <span
                            key={i}
                            className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded"
                          >
                            {tag}
                          </span>
                        ))}
                        {challenge.tags.length > 3 && (
                          <span className="text-xs px-2 py-1 text-gray-500">
                            +{challenge.tags.length - 3} more
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <Card className="text-center py-12">
            <div className="text-5xl mb-4">🔍</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Challenges Found</h3>
            <p className="text-gray-500 mb-4">Try adjusting your search or filter criteria</p>
            <Button onClick={clearFilters} variant="primary">
              Clear All Filters
            </Button>
          </Card>
        ))}
    </div>
  );
};

export default ChallengeExplorer;
