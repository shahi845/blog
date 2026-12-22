import { useState } from 'react';
import { COVER_MEDIA } from '../data/seedData';
import type { CoverKey } from '../types/blog';

interface CoverArtworkProps {
  coverKey: CoverKey;
  alt: string;
  aspectClass?: string;
  className?: string;
  priority?: boolean;
}

export function CoverArtwork({
  coverKey,
  alt,
  aspectClass = 'aspect-[4/3]',
  className = '',
  priority = false,
}: CoverArtworkProps) {
  const [failed, setFailed] = useState(false);
  const media = COVER_MEDIA[coverKey] ?? COVER_MEDIA.plate_hairlines;

  if (!media.src || failed) {
    const isCommonplace = coverKey === 'plate_commonplace';
    return (
      <div
        className={`relative w-full overflow-hidden bg-[#F2EDE4] border border-[#D6CEBE] flex flex-col justify-between p-6 ${aspectClass} ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="flex items-center justify-between font-mono text-[11px] text-[#78716C] tabular-nums">
          <span>{media.plateIndex ?? 'Plate'}</span>
          <span>{isCommonplace ? 'INDEX · FOLIO' : 'GRID · 12 COL'}</span>
        </div>

        {isCommonplace ? (
          <svg
            viewBox="0 0 320 150"
            className="w-full h-auto my-auto text-[#1C1917]"
            aria-hidden="true"
          >
            <rect x="28" y="18" width="264" height="114" fill="#FBF9F5" stroke="#B8AE9E" strokeWidth="1" />
            <line x1="28" y1="42" x2="292" y2="42" stroke="#1E3A8A" strokeWidth="0.9" strokeOpacity="0.6" />
            <line x1="28" y1="64" x2="292" y2="64" stroke="#D6CEBE" strokeWidth="0.8" />
            <line x1="28" y1="86" x2="292" y2="86" stroke="#D6CEBE" strokeWidth="0.8" />
            <line x1="28" y1="108" x2="292" y2="108" stroke="#D6CEBE" strokeWidth="0.8" />
            <line x1="72" y1="18" x2="72" y2="132" stroke="#78350F" strokeWidth="0.7" strokeOpacity="0.55" />
            <rect x="86" y="50" width="128" height="4" fill="#1C1917" fillOpacity="0.72" />
            <rect x="86" y="72" width="164" height="4" fill="#57534E" fillOpacity="0.55" />
            <rect x="86" y="94" width="96" height="4" fill="#57534E" fillOpacity="0.45" />
            <rect x="86" y="116" width="142" height="3" fill="#78716C" fillOpacity="0.35" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 320 150"
            className="w-full h-auto my-auto text-[#1C1917]"
            aria-hidden="true"
          >
            <line x1="24" y1="22" x2="296" y2="22" stroke="#1C1917" strokeWidth="1" strokeOpacity="0.65" />
            <line x1="24" y1="26" x2="296" y2="26" stroke="#1C1917" strokeWidth="0.4" strokeOpacity="0.45" />
            <line x1="112" y1="38" x2="112" y2="128" stroke="#B8AE9E" strokeWidth="0.8" />
            <line x1="208" y1="38" x2="208" y2="128" stroke="#B8AE9E" strokeWidth="0.8" />
            <rect x="24" y="42" width="74" height="82" fill="#FBF9F5" stroke="#D6CEBE" strokeWidth="0.8" />
            <rect x="126" y="42" width="68" height="42" fill="#1E3A8A" fillOpacity="0.1" stroke="#1E3A8A" strokeWidth="0.7" strokeOpacity="0.45" />
            <line x1="126" y1="98" x2="194" y2="98" stroke="#1C1917" strokeWidth="0.9" strokeOpacity="0.55" />
            <line x1="126" y1="108" x2="184" y2="108" stroke="#78716C" strokeWidth="0.7" strokeOpacity="0.5" />
            <line x1="126" y1="118" x2="176" y2="118" stroke="#78716C" strokeWidth="0.7" strokeOpacity="0.4" />
            <line x1="222" y1="48" x2="296" y2="48" stroke="#1C1917" strokeWidth="1" strokeOpacity="0.7" />
            <line x1="222" y1="62" x2="296" y2="62" stroke="#D6CEBE" strokeWidth="0.8" />
            <line x1="222" y1="76" x2="280" y2="76" stroke="#D6CEBE" strokeWidth="0.8" />
            <line x1="222" y1="98" x2="296" y2="98" stroke="#78350F" strokeWidth="0.7" strokeOpacity="0.55" />
            <line x1="222" y1="112" x2="290" y2="112" stroke="#D6CEBE" strokeWidth="0.8" />
          </svg>
        )}

        <div className="font-prose italic text-xs text-[#57534E]">
          {media.plateNote ?? alt}
        </div>
      </div>
    );
  }

  return (
    <div className={`relative w-full overflow-hidden bg-[#EDE7DC] ${aspectClass} ${className}`}>
      <img
        src={media.src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        onError={() => setFailed(true)}
        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
      />
    </div>
  );
}
