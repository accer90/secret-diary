import React from 'react';
import { getAvatarStyle } from '../../constants/moods';

export function AvatarBadge({ username = 'D', avatarId = 'rose', size = 'md' }) {
  const style = getAvatarStyle(avatarId);
  const initial = (username.trim()[0] || 'D').toUpperCase();

  const sizeMap = {
    sm: 'w-9 h-9 text-base',
    md: 'w-11 h-11 text-lg',
    lg: 'w-14 h-14 text-2xl',
    xl: 'w-16 h-16 text-3xl',
  };

  return (
    <div
      className={`${sizeMap[size] || sizeMap.md} rounded-full flex items-center justify-center font-display font-semibold shrink-0 select-none transition-transform duration-300`}
      style={{
        backgroundColor: style.bg,
        border: `1.5px solid ${style.ring}`,
        color: style.text,
      }}
      aria-hidden="true"
    >
      {initial}
    </div>
  );
}
