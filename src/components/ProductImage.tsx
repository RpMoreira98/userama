import { useState } from 'react';

interface ProductImageProps {
  src?: string;
  alt: string;
  className?: string;
  priority?: boolean;
}

export function ProductImage({
  src,
  alt,
  className = '',
  priority = false,
}: ProductImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-userama-bg-soft/40 via-userama-surface-alt to-userama-border/60 text-userama-ink-muted p-6 text-center ${className}`}
      >
        <span className="text-[10px] tracking-[0.4em] lowercase font-light">
          use
        </span>
        <span className="text-lg font-bold tracking-tight lowercase leading-none mb-2">
          rama
        </span>
        <span className="text-xs max-w-[18ch] leading-snug opacity-80">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
