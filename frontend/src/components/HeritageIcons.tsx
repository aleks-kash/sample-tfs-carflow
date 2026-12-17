import React from 'react';
import { BodySize, FuelType, ManufacturerKey, SilhouetteVariant } from '../types/fleet';

/**
 * Vintage motorsport spoked wire-wheel & gear emblem for AutoNexus header
 */
export function AutoNexusCrest({ className = 'w-11 h-11' }: { className?: string }) {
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
export function VehicleSilhouette({
  variant,
  paintHex,
  isWhitePaint = false,
}: {
  variant: SilhouetteVariant;
  paintHex: string;
  isWhitePaint?: boolean;
}) {
  // For Grand Prix White on cream card, use crisp charcoal silhouette with bright silver highlights (matching Tesla Model Y card in mockup)
  const bodyFill = isWhitePaint ? '#3E454B' : paintHex;
  const strokeColor = '#1C2228';
  const windowFill = '#FBF7EC';

  const renderWheel = (cx: number, cy: number, r = 16.5) => (
    <g>
      <circle cx={cx} cy={cy} r={r + 3} fill="#FBF7EC" />
      <circle cx={cx} cy={cy} r={r} fill={bodyFill} stroke={strokeColor} strokeWidth="1.5" />
      <circle cx={cx} cy={cy} r={r * 0.63} fill="#FBF7EC" />
      <circle cx={cx} cy={cy} r={r * 0.45} fill="none" stroke={bodyFill} strokeWidth="1.4" strokeDasharray="3.5 2.5" />
      <circle cx={cx} cy={cy} r={r * 0.2} fill={bodyFill} />
    </g>
  );

  switch (variant) {
    case 'sedan-fastback':
      // Sleek Porsche Taycan / Grand Touring fastback profile
      return (
        <svg viewBox="0 0 320 112" className="w-full max-w-[250px] h-[88px] mx-auto" aria-hidden="true">
          <ellipse cx="160" cy="96" rx="118" ry="4" fill="#D8CEB8" opacity="0.65" />
          <path
            d="M34 78 C29 76 28 67 34 61 C44 52 72 47 92 44 C114 31 142 22 178 22 C214 22 241 34 263 47 C278 49 289 54 291 64 C292 73 288 79 278 80 L42 80 Z"
            fill={bodyFill}
          />
          {/* Fastback greenhouse */}
          <path
            d="M104 45 C124 33 148 27 177 27 C205 27 228 34 246 45 L104 45 Z"
            fill={windowFill}
          />
          {/* B-pillar */}
          <path d="M170 26 L163 46 L169 46 L176 26 Z" fill={bodyFill} />
          {/* Side beltline highlight */}
          <path d="M72 56 Q165 52 268 57" stroke="#FBF7EC" strokeWidth="1.4" strokeOpacity="0.45" fill="none" />
          {/* Headlight & Taillight accents */}
          <path d="M36 61 L52 57 L48 63 Z" fill="#FBF7EC" opacity="0.85" />
          <path d="M276 55 L289 57 L287 62 L276 60 Z" fill="#D95E26" opacity="0.85" />
          {renderWheel(87, 79, 16.5)}
          {renderWheel(238, 79, 16.5)}
        </svg>
      );

    case 'suv-modern':
      // BMW iX / Porsche Macan athletic luxury SUV
      return (
        <svg viewBox="0 0 320 112" className="w-full max-w-[250px] h-[88px] mx-auto" aria-hidden="true">
          <ellipse cx="160" cy="96" rx="116" ry="4" fill="#D8CEB8" opacity="0.65" />
          <path
            d="M36 78 C32 76 32 62 37 53 C43 44 68 41 90 39 C110 25 132 18 176 18 L244 19 C257 20 268 30 278 44 L286 58 C288 68 286 78 276 79 L44 79 Z"
            fill={bodyFill}
          />
          {/* Greenhouse */}
          <path
            d="M102 41 C119 29 138 24 176 24 L236 25 C246 26 254 33 262 42 L102 41 Z"
            fill={windowFill}
          />
          {/* Pillars */}
          <path d="M167 23 L162 43 L168 43 L173 23 Z" fill={bodyFill} />
          <path d="M223 24 L228 43 L234 43 L229 24 Z" fill={bodyFill} />
          {/* Sculpted lower crease */}
          <path d="M112 69 L210 69" stroke="#FBF7EC" strokeWidth="1.6" strokeOpacity="0.45" />
          {/* Headlight */}
          <path d="M38 53 L58 51 L55 56 L38 57 Z" fill="#FBF7EC" opacity="0.85" />
          {renderWheel(85, 78, 17.5)}
          {renderWheel(238, 78, 17.5)}
        </svg>
      );

    case 'suv-angular':
      // Toyota RAV4 / Land Cruiser crisp geometric SUV
      return (
        <svg viewBox="0 0 320 112" className="w-full max-w-[250px] h-[88px] mx-auto" aria-hidden="true">
          <ellipse cx="160" cy="96" rx="116" ry="4" fill="#D8CEB8" opacity="0.65" />
          <path
            d="M38 78 L35 63 L40 49 L89 41 L119 20 L238 20 L264 41 L282 46 L285 65 L278 78 Z"
            fill={bodyFill}
          />
          {/* Angular windows */}
          <path d="M101 42 L126 26 L232 26 L252 42 Z" fill={windowFill} />
          <path d="M168 25 L164 43 L170 43 L174 25 Z" fill={bodyFill} />
          <path d="M216 25 L222 43 L229 43 L222 25 Z" fill={bodyFill} />
          {/* Trapezoid fender lines */}
          <path d="M108 66 L212 66" stroke="#FBF7EC" strokeWidth="1.4" strokeOpacity="0.4" />
          <path d="M40 52 L57 49 L55 55 L40 56 Z" fill="#FBF7EC" opacity="0.85" />
          {renderWheel(86, 78, 17.5)}
          {renderWheel(236, 78, 17.5)}
        </svg>
      );

    case 'suv-wagon':
      // Volvo XC90 refined upright Nordic silhouette
      return (
        <svg viewBox="0 0 320 112" className="w-full max-w-[250px] h-[88px] mx-auto" aria-hidden="true">
          <ellipse cx="160" cy="96" rx="118" ry="4" fill="#D8CEB8" opacity="0.65" />
          <path
            d="M36 78 C33 75 33 56 38 48 C44 42 74 40 96 39 L123 19 L250 19 C261 20 272 30 278 46 L283 62 C284 72 281 78 273 78 Z"
            fill={bodyFill}
          />
          <path d="M108 40 L129 25 L244 25 C253 26 260 32 265 41 Z" fill={windowFill} />
          <path d="M172 24 L169 42 L175 42 L178 24 Z" fill={bodyFill} />
          <path d="M224 24 L228 42 L234 42 L230 24 Z" fill={bodyFill} />
          {/* Thor hammer headlight accent */}
          <path d="M38 51 H55 M48 48 V54" stroke="#FBF7EC" strokeWidth="1.8" strokeOpacity="0.9" />
          {renderWheel(85, 78, 17.5)}
          {renderWheel(238, 78, 17.5)}
        </svg>
      );

    case 'crossover-coupe':
      // Tesla Model Y smooth dome-roof crossover
      return (
        <svg viewBox="0 0 320 112" className="w-full max-w-[250px] h-[88px] mx-auto" aria-hidden="true">
          <ellipse cx="160" cy="96" rx="115" ry="4" fill="#D8CEB8" opacity="0.65" />
          <path
            d="M36 78 C32 76 32 63 39 56 C50 47 75 43 96 40 C122 23 152 17 188 18 C222 19 250 32 272 47 C282 51 286 58 286 68 C286 75 282 78 274 78 Z"
            fill={bodyFill}
          />
          <path
            d="M108 42 C131 27 156 23 187 23 C215 23 238 32 256 44 Z"
            fill={windowFill}
          />
          <path d="M174 22 L169 44 L175 44 L180 22 Z" fill={bodyFill} />
          <path d="M40 58 L57 54 L54 59 Z" fill="#FBF7EC" opacity="0.85" />
          {renderWheel(88, 78, 16.5)}
          {renderWheel(236, 78, 16.5)}
        </svg>
      );

    case 'pickup-truck':
      // Ford F-150 Lightning crew-cab pickup
      return (
        <svg viewBox="0 0 320 112" className="w-full max-w-[252px] h-[88px] mx-auto" aria-hidden="true">
          <ellipse cx="160" cy="96" rx="124" ry="4" fill="#D8CEB8" opacity="0.65" />
          <path
            d="M28 77 L28 53 C28 47 33 44 42 43 L92 41 L115 20 L205 20 L208 43 L290 43 L292 68 L286 77 Z"
            fill={bodyFill}
          />
          {/* Cab windows */}
          <path d="M104 41 L122 26 L198 26 L199 41 Z" fill={windowFill} />
          <path d="M156 25 L154 42 L161 42 L162 25 Z" fill={bodyFill} />
          {/* Bed & fender accent line */}
          <path d="M110 66 L208 66" stroke="#FBF7EC" strokeWidth="1.5" strokeOpacity="0.45" />
          {/* Signature LED light bar */}
          <path d="M30 48 H44 V56 H30 Z" fill="#FBF7EC" opacity="0.85" />
          {renderWheel(79, 77, 18)}
          {renderWheel(242, 77, 18)}
        </svg>
      );

    case 'compact-hatch':
      // Hot hatch / Compact EV profile
      return (
        <svg viewBox="0 0 320 112" className="w-full max-w-[235px] h-[88px] mx-auto" aria-hidden="true">
          <ellipse cx="160" cy="96" rx="100" ry="4" fill="#D8CEB8" opacity="0.65" />
          <path
            d="M54 78 C49 76 49 62 56 54 C64 46 84 43 102 40 C118 25 142 20 176 20 L226 21 C242 22 254 34 261 52 L264 68 C264 75 260 78 252 78 Z"
            fill={bodyFill}
          />
          <path d="M113 41 C128 28 148 25 178 25 L221 26 C232 27 240 34 246 42 Z" fill={windowFill} />
          <path d="M174 24 L170 43 L176 43 L180 24 Z" fill={bodyFill} />
          <path d="M56 55 L72 52 L70 57 L56 59 Z" fill="#FBF7EC" opacity="0.85" />
          {renderWheel(98, 78, 16)}
          {renderWheel(222, 78, 16)}
        </svg>
      );

    case 'utility-van':
      // Heritage paddock cargo / VIP van
      return (
        <svg viewBox="0 0 320 112" className="w-full max-w-[250px] h-[88px] mx-auto" aria-hidden="true">
          <ellipse cx="160" cy="96" rx="118" ry="4" fill="#D8CEB8" opacity="0.65" />
          <path
            d="M36 78 L34 60 C34 50 42 44 56 41 L82 22 C88 18 98 17 112 17 L268 17 C278 17 284 23 284 33 L285 69 C285 75 280 78 273 78 Z"
            fill={bodyFill}
          />
          <path d="M68 41 L88 24 L132 24 L132 41 Z" fill={windowFill} />
          <path d="M142 24 L268 24 L268 41 L142 41 Z" fill={windowFill} opacity="0.82" />
          <path d="M198 23 V42 M235 23 V42" stroke={bodyFill} strokeWidth="4" />
          <path d="M114 66 L216 66" stroke="#FBF7EC" strokeWidth="1.4" strokeOpacity="0.45" />
          <path d="M36 53 H50 V58 H36 Z" fill="#FBF7EC" opacity="0.85" />
          {renderWheel(85, 78, 17)}
          {renderWheel(238, 78, 17)}
        </svg>
      );
  }
}
