// @author Nishitha Thatha Anil
import React from 'react';

/**
 * SkeletonCard
 * A pulsing placeholder card used while page data is loading.
 * Matches the visual footprint of a real content card so the layout
 * does not shift when data arrives.
 *
 * Props:
 *   lines   (number) — number of text-line placeholders to show (default 3)
 *   height  (string) — Tailwind height class for the top block (default 'h-8')
 *   className (string) — extra classes on the wrapper
 */
const SkeletonCard = ({ lines = 3, height = 'h-8', className = '' }) => (
  <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
    <div className={`${height} bg-gray-200 rounded animate-skeleton mb-4`} />
    {Array.from({ length: lines }).map((_, i) => (
      <div
        key={i}
        className={`h-3 bg-gray-200 rounded animate-skeleton mb-2 ${
          i === lines - 1 ? 'w-2/3' : 'w-full'
        }`}
        style={{ animationDelay: `${i * 80}ms` }}
      />
    ))}
  </div>
);

/**
 * SkeletonStatCard
 * Matches the 4-column stat card row on the Dashboard.
 */
export const SkeletonStatCard = () => (
  <div className="bg-white rounded-lg shadow-md p-6">
    <div className="h-3 w-24 bg-gray-200 rounded animate-skeleton mb-3" />
    <div className="h-10 w-16 bg-gray-200 rounded animate-skeleton mb-2" />
    <div className="h-3 w-32 bg-gray-200 rounded animate-skeleton" />
  </div>
);

/**
 * SkeletonPostCard
 * Matches the height/layout of a social PostCard.
 */
export const SkeletonPostCard = () => (
  <div className="bg-white rounded-lg shadow-md p-6">
    {/* Avatar + name row */}
    <div className="flex items-center mb-4 space-x-3">
      <div className="w-10 h-10 rounded-full bg-gray-200 animate-skeleton flex-shrink-0" />
      <div className="flex-1">
        <div className="h-3 w-28 bg-gray-200 rounded animate-skeleton mb-1" />
        <div className="h-2.5 w-20 bg-gray-200 rounded animate-skeleton" />
      </div>
    </div>
    {/* Body lines */}
    <div className="h-3 w-full bg-gray-200 rounded animate-skeleton mb-2" />
    <div className="h-3 w-5/6 bg-gray-200 rounded animate-skeleton mb-2" />
    <div className="h-3 w-4/6 bg-gray-200 rounded animate-skeleton mb-4" />
    {/* Actions row */}
    <div className="flex space-x-4 pt-3 border-t border-gray-100">
      <div className="h-3 w-12 bg-gray-200 rounded animate-skeleton" />
      <div className="h-3 w-16 bg-gray-200 rounded animate-skeleton" />
    </div>
  </div>
);

/**
 * SkeletonChallengeDetail
 * Matches the layout of the ChallengeDetail page.
 */
export const SkeletonChallengeDetail = () => (
  <div className="container mx-auto px-4 py-8">
    {/* Back buttons */}
    <div className="flex items-center gap-4 mb-6">
      <div className="h-9 w-36 bg-gray-200 rounded animate-skeleton" />
      <div className="h-9 w-28 bg-gray-200 rounded animate-skeleton" />
    </div>
    {/* Header card */}
    <div className="bg-white rounded-lg shadow-md p-6 mb-8">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex gap-2 mb-3">
            <div className="h-6 w-20 bg-gray-200 rounded animate-skeleton" />
            <div className="h-6 w-16 bg-gray-200 rounded animate-skeleton" />
          </div>
          <div className="h-9 w-3/4 bg-gray-200 rounded animate-skeleton mb-3" />
          <div className="h-4 w-full bg-gray-200 rounded animate-skeleton mb-2" />
          <div className="h-4 w-5/6 bg-gray-200 rounded animate-skeleton" />
        </div>
        <div className="ml-8">
          <div className="h-14 w-20 bg-gray-200 rounded animate-skeleton" />
        </div>
      </div>
    </div>
    {/* Body grid */}
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-6">
        <SkeletonCard lines={5} />
        <SkeletonCard lines={4} />
      </div>
      <div className="space-y-6">
        <SkeletonCard lines={3} />
        <SkeletonCard lines={2} />
      </div>
    </div>
  </div>
);

/**
 * SkeletonProfile
 * Matches the layout of the Profile page header + tab area.
 */
export const SkeletonProfile = () => (
  <div className="min-h-screen bg-gray-50">
    {/* Header */}
    <div className="bg-white border-b border-gray-200">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="flex flex-col md:flex-row md:items-start md:space-x-6">
          {/* Avatar */}
          <div className="w-24 h-24 rounded-full bg-gray-200 animate-skeleton mb-4 md:mb-0 flex-shrink-0" />
          <div className="flex-1">
            <div className="h-7 w-48 bg-gray-200 rounded animate-skeleton mb-2" />
            <div className="h-4 w-28 bg-gray-200 rounded animate-skeleton mb-4" />
            <div className="grid grid-cols-4 gap-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="text-center">
                  <div className="h-8 w-12 bg-gray-200 rounded animate-skeleton mx-auto mb-1" />
                  <div className="h-3 w-16 bg-gray-200 rounded animate-skeleton mx-auto" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
    {/* Tab bar placeholder */}
    <div className="container mx-auto px-4 py-6 max-w-5xl">
      <div className="bg-white rounded-lg shadow-md mb-6 p-4 flex space-x-4">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="flex-1 h-6 bg-gray-200 rounded animate-skeleton"
            style={{ animationDelay: `${i * 80}ms` }}
          />
        ))}
      </div>
      {/* Content cards */}
      <div className="space-y-6">
        {[0, 1, 2].map((i) => (
          <SkeletonCard key={i} lines={4} style={{ animationDelay: `${i * 100}ms` }} />
        ))}
      </div>
    </div>
  </div>
);

/**
 * SkeletonChallengeComplete
 * Matches the layout of the ChallengeComplete page while data loads.
 */
export const SkeletonChallengeComplete = () => (
  <div className="min-h-screen bg-gray-50">
    <div className="container mx-auto px-4 py-6 max-w-3xl">
      {/* Back link */}
      <div className="h-5 w-36 bg-gray-200 rounded animate-skeleton mb-4" />
      {/* Title */}
      <div className="h-9 w-2/3 bg-gray-200 rounded animate-skeleton mb-2" />
      <div className="h-4 w-1/2 bg-gray-200 rounded animate-skeleton mb-6" />
      {/* Info card */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[0, 1, 2].map((i) => (
            <div key={i}>
              <div
                className="h-3 w-12 bg-gray-200 rounded animate-skeleton mb-2"
                style={{ animationDelay: `${i * 80}ms` }}
              />
              <div
                className="h-7 w-20 bg-gray-200 rounded animate-skeleton"
                style={{ animationDelay: `${i * 80}ms` }}
              />
            </div>
          ))}
        </div>
      </div>
      {/* Form card */}
      <SkeletonCard lines={5} height="h-10" />
    </div>
  </div>
);

export default SkeletonCard;
