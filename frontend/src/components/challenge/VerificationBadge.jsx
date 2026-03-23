import React from 'react';

/**
 * VerificationBadge Component
 * Display verification status with visual indicators
 * Author: Nishitha Thatha Anil
 */
const VerificationBadge = ({
  verified,
  verified_at,
  verified_by_name,
  verification_notes,
  rejected,
}) => {
  /**
   * Get badge configuration based on status
   */
  const getBadgeConfig = () => {
    if (rejected) {
      return {
        icon: '✗',
        bgColor: 'bg-red-100',
        textColor: 'text-red-800',
        borderColor: 'border-red-200',
        label: 'Rejected',
        description: 'This completion was rejected',
      };
    }

    if (verified) {
      return {
        icon: '✓',
        bgColor: 'bg-green-100',
        textColor: 'text-green-800',
        borderColor: 'border-green-200',
        label: 'Verified',
        description: 'This completion has been verified',
      };
    }

    return {
      icon: '⏳',
      bgColor: 'bg-yellow-100',
      textColor: 'text-yellow-800',
      borderColor: 'border-yellow-200',
      label: 'Pending',
      description: 'Awaiting verification',
    };
  };

  const config = getBadgeConfig();

  return (
    <div className={`border ${config.borderColor} ${config.bgColor} rounded-lg p-4`}>
      <div className="flex items-start space-x-3">
        {/* Icon */}
        <div
          className={`flex-shrink-0 w-10 h-10 ${config.bgColor} rounded-full flex items-center justify-center text-xl`}
        >
          {config.icon}
        </div>

        {/* Content */}
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-1">
            <span className={`font-semibold ${config.textColor}`}>{config.label}</span>
          </div>

          <p className={`text-sm ${config.textColor}`}>{config.description}</p>

          {/* Verification Details */}
          {verified && verified_by_name && (
            <div className="mt-2 text-xs text-gray-600">
              <p>
                Verified by <span className="font-medium">{verified_by_name}</span>
              </p>
              {verified_at && (
                <p className="mt-1">
                  on{' '}
                  {new Date(verified_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              )}
            </div>
          )}

          {/* Verification Notes */}
          {verification_notes && (
            <div className="mt-3 p-3 bg-white rounded border border-gray-200">
              <p className="text-xs font-medium text-gray-700 mb-1">Verifier Notes:</p>
              <p className="text-sm text-gray-900">{verification_notes}</p>
            </div>
          )}

          {/* Pending Message */}
          {!verified && !rejected && (
            <div className="mt-2 text-xs text-gray-600">
              <p>Your completion will be reviewed by an expert verifier.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VerificationBadge;
