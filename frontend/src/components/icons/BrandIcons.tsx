import type { ManufacturerKey } from '../../types/cars';

export function CarFlowCrest({ className = 'w-11 h-11' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer gear teeth ring */}
      <circle cx="32" cy="32" r="27" stroke="#22303C" strokeWidth="4" strokeDasharray="4.5 3.2" />
      <circle cx="32" cy="32" r="23.5" fill="#FBF7EC" stroke="#22303C" strokeWidth="2.4" />
      <circle cx="32" cy="32" r="18.5" stroke="#22303C" strokeWidth="1.4" />
      {/* 12 crossed spokes */}
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i * 30 * Math.PI) / 180;
        const x1 = 32 + Math.cos(angle) * 7;
        const y1 = 32 + Math.sin(angle) * 7;
        const x2 = 32 + Math.cos(angle) * 18.2;
        const y2 = 32 + Math.sin(angle) * 18.2;
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="#22303C"
            strokeWidth="1.25"
          />
        );
      })}
      {/* Center knock-off hub */}
      <circle cx="32" cy="32" r="7.5" fill="#22303C" />
      <circle cx="32" cy="32" r="4.2" fill="#FBF7EC" />
      <circle cx="32" cy="32" r="1.8" fill="#D6632A" />
    </svg>
  );
}

/**
 * Crisp custom marque crests matching the heritage cards
 */
export function MarqueBadge({
  manufacturer,
  className = 'w-5 h-5',
}: {
  manufacturer: ManufacturerKey;
  className?: string;
}) {
  switch (manufacturer) {
    case 'PORSCHE':
      return (
        <svg viewBox="0 0 28 32" className={className} aria-hidden="true">
          <path
            d="M3 3H25V17C25 24 14 29 14 29C14 29 3 24 3 17V3Z"
            fill="#D4A647"
            stroke="#3B2B14"
            strokeWidth="1.6"
          />
          <rect x="4.5" y="4.5" width="9.5" height="9" fill="#B52B27" />
          <rect x="14" y="13.5" width="9.5" height="9" fill="#1F2428" />
          <path d="M5 16H13M5 19H12.5" stroke="#1F2428" strokeWidth="1.4" />
          <path d="M15.5 7H23M15.5 10H23" stroke="#1F2428" strokeWidth="1.4" />
          <path d="M11 11H17V18L14 20.5L11 18V11Z" fill="#E6C36B" stroke="#3B2B14" strokeWidth="1" />
        </svg>
      );
    case 'BMW':
      return (
        <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
          <circle cx="14" cy="14" r="12.5" fill="#1D2228" stroke="#9EA6AE" strokeWidth="1.4" />
          <circle cx="14" cy="14" r="8.2" fill="#FBF7EC" />
          <path d="M14 5.8A8.2 8.2 0 0 0 5.8 14H14V5.8Z" fill="#1E60A8" />
          <path d="M14 22.2A8.2 8.2 0 0 0 22.2 14H14V22.2Z" fill="#1E60A8" />
          <circle cx="14" cy="14" r="8.2" fill="none" stroke="#1D2228" strokeWidth="1" />
        </svg>
      );
    case 'TOYOTA':
      return (
        <svg viewBox="0 0 34 24" className={className} aria-hidden="true">
          <ellipse cx="17" cy="12" rx="14.5" ry="9.5" fill="none" stroke="#A62A2A" strokeWidth="2.1" />
          <ellipse cx="17" cy="12" rx="4.2" ry="8.8" fill="none" stroke="#A62A2A" strokeWidth="1.8" />
          <ellipse cx="17" cy="8.5" rx="9.5" ry="3.4" fill="none" stroke="#A62A2A" strokeWidth="1.8" />
        </svg>
      );
    case 'FORD':
      return (
        <svg viewBox="0 0 38 22" className={className} aria-hidden="true">
          <ellipse cx="19" cy="11" rx="17" ry="8.5" fill="#1A457A" stroke="#C5CDD4" strokeWidth="1.6" />
          <ellipse cx="19" cy="11" rx="14.5" ry="6.2" fill="none" stroke="#E5ECF2" strokeWidth="0.8" />
          <text
            x="19"
            y="14"
            textAnchor="middle"
            fill="#FBF7EC"
            fontSize="8.5"
            fontStyle="italic"
            fontWeight="700"
            fontFamily="Georgia, serif"
          >
            Ford
          </text>
        </svg>
      );
    case 'TESLA':
      return (
        <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
          <path
            d="M4 6.5C9.5 4.2 18.5 4.2 24 6.5L22.5 8.6C18.5 7 16 7.2 14 9.5C12 7.2 9.5 7 5.5 8.6L4 6.5Z"
            fill="#C0262D"
          />
          <path
            d="M7.5 10C10.5 9.2 12.2 10.4 14 24.5C15.8 10.4 17.5 9.2 20.5 10L19 11.8C17.2 11.4 16 12.8 14 24.5C12 12.8 10.8 11.4 9 11.8L7.5 10Z"
            fill="#C0262D"
          />
        </svg>
      );
    case 'VOLVO':
      return (
        <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
          <circle cx="13" cy="15" r="9.5" fill="none" stroke="#36414B" strokeWidth="2.2" />
          <path d="M19.8 8.2L24.5 3.5M19.5 3.5H24.5V8.5" stroke="#36414B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="4" y="13" width="18" height="4" rx="1" fill="#1E4670" />
          <text x="13" y="16.2" textAnchor="middle" fill="#FBF7EC" fontSize="4.2" fontWeight="700" letterSpacing="0.5">
            VOLVO
          </text>
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
          <circle cx="14" cy="14" r="12" fill="#EFE6D2" stroke="#9D7F4B" strokeWidth="1.6" />
          <text
            x="14"
            y="18"
            textAnchor="middle"
            fill="#2B2620"
            fontSize="12"
            fontWeight="800"
            fontFamily="Georgia, serif"
          >
            {(manufacturer || 'A').trim().charAt(0).toUpperCase()}
          </text>
        </svg>
      );
  }
}

/**
 * Miniature silhouette icons for the Body Size filter row
 */
