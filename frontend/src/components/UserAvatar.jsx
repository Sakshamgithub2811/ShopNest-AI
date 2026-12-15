import { useState } from 'react';

/**
 * Renders user avatar with no-referrer policy (prevents Google CDN 429/403 blocks)
 * and gracefully falls back to initials/icon if the image fails to load.
 */
export const UserAvatar = ({ src, alt, fallback, className = 'w-full h-full object-cover' }) => {
  const [failedSrc, setFailedSrc] = useState('');
  const showImage = Boolean(src) && failedSrc !== src;

  if (!showImage) {
    return fallback;
  }

  return (
    <img
      src={src}
      alt={alt || 'User avatar'}
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={className}
    />
  );
};
