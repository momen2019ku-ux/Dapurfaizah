import React, {useState} from 'react';
import {UtensilsCrossed} from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  priority?: boolean;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  containerClassName = '',
  priority = false,
}) => {
  const [loaded, setLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  return (
    <div
      className={`relative overflow-hidden bg-neutral-200/70 dark:bg-neutral-800/80 ${containerClassName}`}
    >
      {!loaded && !hasError && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-800 dark:via-neutral-700/60 dark:to-neutral-800"
        />
      )}

      {hasError ? (
        <div className="flex flex-col items-center justify-center w-full h-full min-h-[160px] p-4 text-center bg-gradient-to-br from-[#2E7D32]/10 via-neutral-100 to-[#FFB300]/10 dark:from-[#2E7D32]/20 dark:via-neutral-900 dark:to-[#FFB300]/10">
          <UtensilsCrossed className="w-8 h-8 text-[#2E7D32] dark:text-[#66BB6A] mb-2" />
          <span className="text-xs font-medium text-neutral-600 dark:text-neutral-300 line-clamp-2">
            {alt}
          </span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          onError={() => setHasError(true)}
          className={`${className} transition-opacity duration-300 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
};
