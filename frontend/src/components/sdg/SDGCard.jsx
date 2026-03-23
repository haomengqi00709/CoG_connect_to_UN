// @author Nishitha Thatha Anil
import React from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../common/Card';
import { formatNumber } from '../../utils/formatters';

/**
 * SDG Card Component
 * Displays a single SDG with its stats.
 * Stats fields (totalChallenges, totalCompletions, totalImpact) are camelCased
 * by the API client's deepCamel() normalizer.
 */
const SDGCard = ({ sdg }) => {
  const navigate = useNavigate();

  return (
    <Card
      className="relative overflow-hidden"
      hover={true}
      onClick={() => navigate(`/sdg/${sdg.id}`)}
    >
      {/* Colored top border */}
      <div className="absolute top-0 left-0 right-0 h-2" style={{ backgroundColor: sdg.color }} />

      {/* SDG Number + Completions */}
      <div className="flex items-start justify-between mb-3 mt-2">
        <div className="text-4xl font-bold" style={{ color: sdg.color }}>
          {sdg.sdgNumber}
        </div>
        <div className="text-right">
          <div className="text-sm text-gray-500">Completions</div>
          <div className="text-2xl font-bold text-gray-900">
            {formatNumber(sdg.totalCompletions ?? sdg.total_completions ?? 0)}
          </div>
        </div>
      </div>

      {/* SDG Name */}
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{sdg.name}</h3>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-gray-200">
        <div>
          <div className="text-xs text-gray-500">Challenges</div>
          <div className="text-sm font-semibold text-gray-900">
            {formatNumber(sdg.totalChallenges ?? sdg.total_challenges ?? 0)}
          </div>
        </div>
        <div>
          <div className="text-xs text-gray-500">Total Impact</div>
          <div className="text-sm font-semibold text-gray-900">
            {formatNumber(sdg.totalImpact ?? sdg.total_impact ?? 0)}
          </div>
        </div>
      </div>
    </Card>
  );
};

export default SDGCard;
