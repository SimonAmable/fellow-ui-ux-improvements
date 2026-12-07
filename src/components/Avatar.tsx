import React, { useState } from 'react';

interface AvatarProps {
  src?: string;
  alt: string;
  initials: string;
  bgColor?: string;
  className?: string;
  textClassName?: string;
}

export function Avatar({
  src,
  alt,
  initials,
  bgColor = '#596FFF',
  className = 'w-6 h-6 rounded-full',
  textClassName = 'text-[10px] font-semibold',
}: AvatarProps) {
  const [errored, setErrored] = useState(false);

  if (!src || errored) {
    return (
      <span
        aria-label={alt}
        className={`inline-flex items-center justify-center shrink-0 text-white select-none ${className} ${textClassName}`}
        style={{ backgroundColor: bgColor }}
      >
        {initials}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setErrored(true)}
      className={`object-cover shrink-0 select-none ${className}`}
    />
  );
}
