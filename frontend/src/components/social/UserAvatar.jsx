import React from 'react';
import { Link } from 'react-router-dom';

/**
 * UserAvatar Component
 * Display user avatar with initials or image
 * Links to user profile
 * Author: Nishitha Thatha Anil
 */
const UserAvatar = ({ user, size = 'md', showName = false, className = '' }) => {
  // Size configurations
  const sizeClasses = {
    sm: 'w-8 h-8 text-sm',
    md: 'w-10 h-10 text-base',
    lg: 'w-12 h-12 text-lg',
    xl: 'w-16 h-16 text-xl',
    '2xl': 'w-20 h-20 text-2xl',
  };

  // Get user initials
  const getInitials = () => {
    if (!user) return '?';
    if (user.name) {
      const names = user.name.split(' ');
      if (names.length >= 2) {
        return `${names[0].charAt(0)}${names[1].charAt(0)}`.toUpperCase();
      }
      return names[0].charAt(0).toUpperCase();
    }
    if (user.username) {
      return user.username.charAt(0).toUpperCase();
    }
    return 'U';
  };

  // Get random color based on user ID
  const getAvatarColor = () => {
    if (!user?.id) return 'bg-blue-600';
    const colors = [
      'bg-blue-600',
      'bg-green-600',
      'bg-purple-600',
      'bg-pink-600',
      'bg-indigo-600',
      'bg-red-600',
      'bg-yellow-600',
      'bg-teal-600',
    ];
    const hash = user.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[hash % colors.length];
  };

  const avatarContent = (
    <div className={`flex items-center ${className}`}>
      {/* Avatar Circle */}
      {user?.avatarUrl ? (
        <img
          src={user.avatarUrl}
          alt={user.name || user.username}
          className={`${sizeClasses[size]} rounded-full object-cover border-2 border-white shadow`}
        />
      ) : (
        <div
          className={`${sizeClasses[size]} ${getAvatarColor()} rounded-full flex items-center justify-center text-white font-semibold shadow`}
        >
          {getInitials()}
        </div>
      )}

      {/* Optional Name */}
      {showName && user && (
        <div className="ml-3">
          <p className="text-sm font-semibold text-gray-900">{user.name || user.username}</p>
          {user.name && user.username && <p className="text-xs text-gray-500">@{user.username}</p>}
        </div>
      )}
    </div>
  );

  // If user ID exists, make it a link
  if (user?.id) {
    return (
      <Link to={`/profile/${user.id}`} className="hover:opacity-80 transition-opacity">
        {avatarContent}
      </Link>
    );
  }

  return avatarContent;
};

export default UserAvatar;
