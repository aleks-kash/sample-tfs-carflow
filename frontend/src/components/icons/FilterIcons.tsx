import type { BodySize, FuelType } from '../../types/cars';

export function BodySizeIcon({
  size,
  active,
}: {
  size: BodySize;
  active: boolean;
}) {
  const fill = active ? '#1A5332' : '#242E38';
  switch (size) {
    case 'COMPACT':
      return (
        <svg viewBox="0 0 56 26" className="w-11 h-5" aria-hidden="true">
          <path
            d="M8 18H48C49.5 18 50 16.5 49.5 14.5L47 11.5L38 6.5C36 5.5 32 5 26 5H17C14 5 11.5 7 9.5 11L7 14C6.5 15.5 6.8 18 8 18Z"
            fill={fill}
          />
          <path d="M16 7.5H27L34.5 11H13.5L16 7.5Z" fill="#F3ECDA" />
          <circle cx="16" cy="18.5" r="4" fill="#F3ECDA" stroke={fill} strokeWidth="2.2" />
          <circle cx="40" cy="18.5" r="4" fill="#F3ECDA" stroke={fill} strokeWidth="2.2" />
        </svg>
      );
    case 'SEDAN':
      return (
        <svg viewBox="0 0 64 26" className="w-12 h-5" aria-hidden="true">
          <path
            d="M5 18H58C59.5 18 60 16 59 14.2L53 11.2L42 6.5C39.5 5.6 35 5.2 29 5.2H22C18 5.2 14.5 7.2 11 11L5.5 13.5C4.2 14.5 4 18 5 18Z"
            fill={fill}
          />
          <path d="M20 7.4H33.5L41 11H16L20 7.4Z" fill="#F3ECDA" />
          <circle cx="16.5" cy="18.5" r="4" fill="#F3ECDA" stroke={fill} strokeWidth="2.2" />
          <circle cx="47.5" cy="18.5" r="4" fill="#F3ECDA" stroke={fill} strokeWidth="2.2" />
        </svg>
      );
    case 'SUV':
      return (
        <svg viewBox="0 0 64 28" className="w-12 h-5" aria-hidden="true">
          <path
            d="M5 19H58C59.5 19 60 17 59.2 14.8L57 10.5L47 9.5L40 4.5C38 3.6 33 3.4 25 3.4H14C11.5 3.4 9.5 5.2 8.2 9.5L5.2 13C4.2 15 4 19 5 19Z"
            fill={fill}
          />
          <path d="M13 6H35L42 10.2H11L13 6Z" fill="#F3ECDA" />
          <circle cx="16.5" cy="19.5" r="4.3" fill="#F3ECDA" stroke={fill} strokeWidth="2.3" />
          <circle cx="47.5" cy="19.5" r="4.3" fill="#F3ECDA" stroke={fill} strokeWidth="2.3" />
        </svg>
      );
    case 'TRUCK':
      return (
        <svg viewBox="0 0 66 28" className="w-12 h-5" aria-hidden="true">
          <path
            d="M4 19H61C62 19 62.5 16.5 61.8 14L60 11L46 10.2L41 4.5H24V11.2H5.5L4 14.5V19Z"
            fill={fill}
          />
          <path d="M26.5 6.8H39L43 10.5H26.5V6.8Z" fill="#F3ECDA" />
          <circle cx="16" cy="19.5" r="4.3" fill="#F3ECDA" stroke={fill} strokeWidth="2.3" />
          <circle cx="49.5" cy="19.5" r="4.3" fill="#F3ECDA" stroke={fill} strokeWidth="2.3" />
        </svg>
      );
    case 'VAN':
      return (
        <svg viewBox="0 0 64 28" className="w-12 h-5" aria-hidden="true">
          <path
            d="M6 19H58C59.5 19 60 16.8 59.2 14L55.5 9L48 4.2C46 3.5 41 3.4 33 3.4H10.5C8 3.4 6.5 5 6.2 8L5.5 15C5.2 17 5.2 19 6 19Z"
            fill={fill}
          />
          <path d="M10 6H43L49.5 10.5H10V6Z" fill="#F3ECDA" />
          <circle cx="16.5" cy="19.5" r="4.2" fill="#F3ECDA" stroke={fill} strokeWidth="2.2" />
          <circle cx="47" cy="19.5" r="4.2" fill="#F3ECDA" stroke={fill} strokeWidth="2.2" />
        </svg>
      );
  }
}

/**
 * Vintage Fuel Propulsion icons
 */
export function FuelPropulsionIcon({
  fuel,
  active,
}: {
  fuel: FuelType;
  active: boolean;
}) {
  const color = active ? '#1A5332' : '#26323C';
  switch (fuel) {
    case 'PETROL':
      return (
        <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none" aria-hidden="true">
          <rect x="6" y="4" width="12" height="19" rx="2" fill={color} />
          <rect x="8.5" y="6.8" width="7" height="5" rx="0.8" fill="#F3ECDA" />
          <path d="M4.5 23.5H19.5" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <path
            d="M18 9.5H20.5C21.6 9.5 22.5 10.4 22.5 11.5V17C22.5 18.1 23.2 18.8 24 18.8C24.8 18.8 25.2 18.1 25.2 17V9.2L22.5 6.5"
            stroke={color}
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'DIESEL':
      return (
        <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none" aria-hidden="true">
          <path
            d="M14 3.5C14 3.5 6.5 12 6.5 17.2C6.5 21.4 9.85 24.5 14 24.5C18.15 24.5 21.5 21.4 21.5 17.2C21.5 12 14 3.5 14 3.5Z"
            fill={color}
          />
          <path
            d="M11 17.5C11 19.3 12.2 20.8 14 21.2"
            stroke="#F3ECDA"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'ELECTRIC':
      return (
        <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none" aria-hidden="true">
          <path
            d="M16 3L6.5 15.5H13.5L12 25L21.5 12.5H14.5L16 3Z"
            fill={color}
          />
        </svg>
      );
    case 'HYBRID':
      return (
        <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none" aria-hidden="true">
          <path
            d="M22.5 5.5C13.5 5.5 7 10.5 6.5 19.5C14.5 19.5 21.5 14.8 22.5 5.5Z"
            fill={color}
          />
          <path d="M5.5 22.5C9.5 18 14 14.5 18.5 11.5" stroke="#F3ECDA" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M5.5 22.5L9.5 18.5" stroke={color} strokeWidth="2.1" strokeLinecap="round" />
          <path d="M18 15L15 20.5H18.5L17.5 25L22.5 18.8H19L20.2 15H18Z" fill="#D6632A" />
        </svg>
      );
  }
}

/**
 * Detailed, heritage side-profile vehicle silhouette illustrations
 * Dynamically painted in the car's exact paintHex!
 */
