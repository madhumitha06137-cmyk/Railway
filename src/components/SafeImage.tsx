import { useState } from 'react';
import { TrainFront } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({ src, alt, className = '', fallbackLabel }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#102A43] via-[#1B3A5C] to-[#2563EB]/70 text-white/90 ${className}`}
      >
        <TrainFront className="h-9 w-9 opacity-80" />
        {fallbackLabel && (
          <span className="mt-2 px-4 text-center text-xs font-medium tracking-wide text-white/80">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
