import type { SilhouetteVariant } from '../../types/cars';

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
