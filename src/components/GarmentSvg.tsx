import type { GarmentSvgKind } from '../types/boutique';

interface GarmentSvgProps {
  kind: GarmentSvgKind;
  color: string;
  accentColor: string;
  className?: string;
  mode?: 'studio' | 'overlay';
  openFront?: boolean;
}

/**
 * Tailored vector garment renderer used both as minimalist studio plates
 * for catalog items without photography and as transparent AR try-on layers.
 */
export function GarmentSvg({
  kind,
  color,
  accentColor,
  className = '',
  mode = 'studio',
  openFront = false,
}: GarmentSvgProps) {
  const isOverlay = mode === 'overlay';
  const stroke = isOverlay ? 'rgba(0,0,0,0.22)' : 'rgba(0,0,0,0.12)';
  const highlight = 'rgba(255,255,255,0.16)';
  const shadow = 'rgba(0,0,0,0.18)';
  const gradId = `g-${kind}-${color.replace('#', '')}-${mode}`;

  return (
    <svg
      viewBox="0 0 240 280"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="1" />
          <stop offset="55%" stopColor={color} stopOpacity="0.98" />
          <stop offset="100%" stopColor={accentColor} stopOpacity="1" />
        </linearGradient>
        <linearGradient id={`${gradId}-shade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.09" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.14" />
        </linearGradient>
      </defs>

      {kind === 'overcoat' && (
        <g>
          {/* Outer shoulders & long silhouette */}
          <path
            d="M78 24 C95 14 145 14 162 24 L204 42 L222 162 L192 166 L180 86 L186 266 L128 266 L122 118 L118 118 L112 266 L54 266 L60 86 L48 166 L18 162 L36 42 Z"
            fill={`url(#${gradId})`}
            stroke={stroke}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Inner open chest when layered */}
          <path
            d="M92 22 L120 112 L148 22 C136 18 104 18 92 22 Z"
            fill={isOverlay ? 'transparent' : '#D9D7D0'}
            opacity={isOverlay ? 0 : 0.92}
          />
          {/* Structured peaked lapels */}
          <path
            d="M89 22 L72 64 L88 70 L78 88 L118 122 L120 110 L96 22 Z"
            fill={accentColor}
            opacity="0.86"
            stroke={stroke}
            strokeWidth="0.9"
          />
          <path
            d="M151 22 L168 64 L152 70 L162 88 L122 122 L120 110 L144 22 Z"
            fill={accentColor}
            opacity="0.92"
            stroke={stroke}
            strokeWidth="0.9"
          />
          {/* Side flap pockets */}
          <rect x="68" y="168" width="28" height="7" rx="1" fill={accentColor} opacity="0.65" />
          <rect x="144" y="168" width="28" height="7" rx="1" fill={accentColor} opacity="0.65" />
          {/* Double-breasted subtle matte buttons */}
          {[132, 162, 192].map((cy) => (
            <g key={cy}>
              <circle cx="106" cy={cy} r="3.2" fill="#141413" opacity="0.72" />
              <circle cx="136" cy={cy} r="3.2" fill="#141413" opacity="0.72" />
            </g>
          ))}
          {/* Fabric sheen & sleeve crease */}
          <path d="M56 50 L62 110" stroke={highlight} strokeWidth="2" strokeLinecap="round" />
          <path d="M184 50 L178 110" stroke={shadow} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M84 220 L84 256" stroke={shadow} strokeWidth="1.2" opacity="0.45" />
          <path d="M156 220 L156 256" stroke={shadow} strokeWidth="1.2" opacity="0.45" />
        </g>
      )}

      {kind === 'blazer' && (
        <g>
          <path
            d="M82 26 C100 16 140 16 158 26 L202 44 L218 158 L189 162 L177 88 L180 218 C156 224 134 224 123 216 L120 116 L117 216 C106 224 84 224 60 218 L63 88 L51 162 L22 158 L38 44 Z"
            fill={`url(#${gradId})`}
            stroke={stroke}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {!isOverlay && (
            <path d="M96 22 L120 108 L144 22 C131 18 109 18 96 22 Z" fill="#EFEFED" />
          )}
          {/* Notch lapels */}
          <path
            d="M91 22 L75 62 L91 66 L83 78 L119 116 L120 104 L98 22 Z"
            fill={accentColor}
            opacity="0.88"
          />
          <path
            d="M149 22 L165 62 L149 66 L157 78 L121 116 L120 104 L142 22 Z"
            fill={accentColor}
            opacity="0.94"
          />
          {/* Chest welt pocket */}
          <path d="M144 92 L166 95" stroke={highlight} strokeWidth="2.4" strokeLinecap="round" />
          {/* Hip jetted pockets */}
          <rect x="72" y="160" width="28" height="4" rx="1" fill={accentColor} opacity="0.7" />
          <rect x="140" y="160" width="28" height="4" rx="1" fill={accentColor} opacity="0.7" />
          {/* Two horn buttons */}
          <circle cx="120" cy="144" r="3.4" fill="#181817" opacity="0.85" />
          <circle cx="120" cy="168" r="3.4" fill="#181817" opacity="0.85" />
          <path d="M62 66 L64 166" stroke={shadow} strokeWidth="1.5" opacity="0.35" />
          <path d="M178 66 L176 166" stroke={shadow} strokeWidth="1.5" opacity="0.45" />
        </g>
      )}

      {kind === 'overshirt' && (
        <g>
          {openFront && isOverlay ? (
            <>
              {/* Left open panel + natural sleeve */}
              <path
                d="M84 26 Q66 30 38 46 L22 172 L50 174 L63 88 L62 214 L103 214 L103 34 C96 28 90 25 84 26 Z"
                fill={`url(#${gradId})`}
                stroke={stroke}
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              {/* Right open panel + natural sleeve */}
              <path
                d="M156 26 Q174 30 202 46 L218 172 L190 174 L177 88 L178 214 L137 214 L137 34 C144 28 150 25 156 26 Z"
                fill={`url(#${gradId})`}
                stroke={stroke}
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              {/* Open collar lapels */}
              <path d="M84 24 L104 42 L99 54 L76 32 Z" fill={accentColor} stroke={stroke} strokeWidth="0.8" />
              <path d="M156 24 L136 42 L141 54 L164 32 Z" fill={accentColor} stroke={stroke} strokeWidth="0.8" />
              {/* Utility chest pockets */}
              <rect x="69" y="84" width="26" height="30" rx="2" fill={accentColor} opacity="0.45" stroke={stroke} strokeWidth="0.8" />
              <path d="M69 84 H95 V94 L82 98 L69 94 Z" fill={accentColor} opacity="0.7" />
              <rect x="145" y="84" width="26" height="30" rx="2" fill={accentColor} opacity="0.45" stroke={stroke} strokeWidth="0.8" />
              <path d="M145 84 H171 V94 L158 98 L145 94 Z" fill={accentColor} opacity="0.7" />
              {/* Matte buttons along inner left edge */}
              {[62, 92, 122, 152, 182].map((cy) => (
                <circle key={cy} cx="99" cy={cy} r="2.5" fill="#141413" opacity="0.65" />
              ))}
              <path d="M48 56 L58 122" stroke={highlight} strokeWidth="2.2" opacity="0.65" />
              <path d="M192 56 L182 122" stroke={shadow} strokeWidth="2.2" opacity="0.4" />
            </>
          ) : (
            <>
              <path
                d="M84 26 C100 18 140 18 156 26 L202 44 L218 164 L189 167 L177 88 L178 214 L128 214 L128 36 L112 36 L112 214 L62 214 L63 88 L51 167 L22 164 L38 44 Z"
                fill={`url(#${gradId})`}
                stroke={stroke}
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              {!openFront && (
                <rect x="111" y="34" width="18" height="180" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="0.9" />
              )}
              <path d="M84 26 L114 48 L120 34 L94 18 Z" fill={accentColor} stroke={stroke} strokeWidth="0.8" />
              <path d="M156 26 L126 48 L120 34 L146 18 Z" fill={accentColor} stroke={stroke} strokeWidth="0.8" />
              <rect x="74" y="84" width="28" height="32" rx="2" fill={accentColor} opacity="0.42" stroke={stroke} strokeWidth="0.8" />
              <path d="M74 84 H102 V95 L88 99 L74 95 Z" fill={accentColor} opacity="0.65" />
              <rect x="138" y="84" width="28" height="32" rx="2" fill={accentColor} opacity="0.42" stroke={stroke} strokeWidth="0.8" />
              <path d="M138 84 H166 V95 L152 99 L138 95 Z" fill={accentColor} opacity="0.65" />
              {[56, 86, 116, 146, 176, 202].map((cy) => (
                <circle key={cy} cx={openFront ? 110 : 120} cy={cy} r="2.7" fill="#141413" opacity="0.65" />
              ))}
              <path d="M58 58 L62 110" stroke={highlight} strokeWidth="2" opacity="0.7" />
            </>
          )}
        </g>
      )}

      {kind === 'bomber' && (
        <g>
          <path
            d="M84 26 C100 18 140 18 156 26 L202 44 L216 154 L188 158 L176 88 L178 196 C158 202 82 202 62 196 L64 88 L52 158 L24 154 L38 44 Z"
            fill={`url(#${gradId})`}
            stroke={stroke}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Ribbed stand collar */}
          <path d="M84 26 C100 36 140 36 156 26 C144 16 96 16 84 26 Z" fill={accentColor} opacity="0.95" />
          {/* Ribbed hem */}
          <path d="M62 184 H178 V196 C158 202 82 202 62 196 Z" fill={accentColor} opacity="0.92" />
          {/* Ribbed cuffs */}
          <path d="M24 146 L52 150 L52 158 L24 154 Z" fill={accentColor} opacity="0.92" />
          <path d="M188 150 L216 146 L216 154 L188 158 Z" fill={accentColor} opacity="0.92" />
          {/* Brushed two-way zipper */}
          <line x1="120" y1="34" x2="120" y2="198" stroke="#D7D5CE" strokeWidth="2.4" />
          <rect x="116.5" y="48" width="7" height="10" rx="1" fill="#C4C1B8" />
          {/* Angled welt pockets */}
          <line x1="76" y1="142" x2="88" y2="164" stroke={accentColor} strokeWidth="3.6" strokeLinecap="round" />
          <line x1="164" y1="142" x2="152" y2="164" stroke={accentColor} strokeWidth="3.6" strokeLinecap="round" />
          <path d="M52 54 C64 78 60 120 62 162" stroke={highlight} strokeWidth="3" opacity="0.35" strokeLinecap="round" />
        </g>
      )}

      {kind === 'knit-polo' && (
        <g>
          <path
            d="M86 28 C102 20 138 20 154 28 L196 46 L214 158 L187 160 L175 88 L174 208 H66 L65 88 L53 160 L26 158 L44 46 Z"
            fill={`url(#${gradId})`}
            stroke={stroke}
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          {/* Fine ribbed hem & cuffs */}
          <rect x="66" y="196" width="108" height="12" fill={accentColor} opacity="0.52" />
          <path d="M26 150 L53 152 L53 160 L26 158 Z" fill={accentColor} opacity="0.52" />
          <path d="M187 152 L214 150 L214 158 L187 160 Z" fill={accentColor} opacity="0.52" />
          {/* Soft open Johnny collar */}
          <path d="M86 28 L112 52 L120 40 L96 20 Z" fill={accentColor} opacity="0.72" />
          <path d="M154 28 L128 52 L120 40 L144 20 Z" fill={accentColor} opacity="0.72" />
          <path d="M114 40 L120 74 L126 40 Z" fill={isOverlay ? 'transparent' : '#D9D6CE'} opacity={isOverlay ? 0 : 0.9} />
          {/* Subtle vertical knit rib texture */}
          {[80, 96, 112, 128, 144, 160].map((x) => (
            <line key={x} x1={x} y1="74" x2={x} y2="195" stroke={shadow} strokeWidth="0.6" opacity="0.16" />
          ))}
        </g>
      )}

      {kind === 'poplin-shirt' && (
        <g>
          <path
            d="M84 26 C100 18 140 18 156 26 L198 44 L216 164 L188 167 L176 88 L175 212 Q145 224 120 218 Q95 224 65 212 L64 88 L52 167 L24 164 L42 44 Z"
            fill={`url(#${gradId})`}
            stroke={stroke}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Minimalist Mandarin / band collar */}
          <path d="M90 22 Q120 34 150 22 L152 32 Q120 44 88 32 Z" fill={accentColor} opacity="0.58" stroke={stroke} strokeWidth="0.8" />
          {/* Concealed placket */}
          <rect x="114" y="34" width="12" height="184" fill={accentColor} opacity="0.18" />
          <line x1="120" y1="36" x2="120" y2="218" stroke={stroke} strokeWidth="0.9" />
          {/* Pearl buttons hint */}
          {[56, 86, 116, 146, 176].map((cy) => (
            <circle key={cy} cx="120" cy={cy} r="2" fill="#FFFFFF" stroke={stroke} strokeWidth="0.6" opacity="0.85" />
          ))}
          {/* Clean cuff seams */}
          <line x1="25" y1="152" x2="53" y2="155" stroke={stroke} strokeWidth="1" />
          <line x1="187" y1="155" x2="215" y2="152" stroke={stroke} strokeWidth="1" />
          {/* Crisp drape folds */}
          <path d="M84 68 Q92 128 86 196" stroke={shadow} strokeWidth="1" opacity="0.22" />
          <path d="M156 68 Q148 128 154 196" stroke={shadow} strokeWidth="1" opacity="0.22" />
        </g>
      )}

      {kind === 'heavy-tee' && (
        <g>
          <path
            d="M84 30 C102 22 138 22 156 30 L204 52 L190 104 L171 96 L172 214 H68 L69 96 L50 104 L36 52 Z"
            fill={`url(#${gradId})`}
            stroke={stroke}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Thick ribbed crew collar */}
          <path
            d="M86 30 Q120 56 154 30 Q140 24 120 26 Q100 24 86 30 Z"
            fill={accentColor}
            opacity="0.45"
          />
          <path
            d="M86 30 Q120 54 154 30"
            stroke={accentColor}
            strokeWidth="6"
            fill="none"
            opacity="0.7"
          />
          {/* Dropped shoulder seam */}
          <line x1="68" y1="54" x2="72" y2="96" stroke={stroke} strokeWidth="0.9" opacity="0.55" />
          <line x1="172" y1="54" x2="168" y2="96" stroke={stroke} strokeWidth="0.9" opacity="0.55" />
          <path d="M72 204 H168" stroke={stroke} strokeWidth="0.9" opacity="0.45" />
          <path d="M90 80 L94 176" stroke={highlight} strokeWidth="2.5" opacity="0.25" />
        </g>
      )}

      {kind === 'pleated-trousers' && (
        <g>
          <path
            d="M66 24 H174 L182 260 H134 L120 102 L106 260 H58 Z"
            fill={`url(#${gradId})`}
            stroke={stroke}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Tailored waistband */}
          <rect x="66" y="24" width="108" height="16" fill={accentColor} opacity="0.72" />
          {/* Belt loops */}
          {[80, 106, 134, 160].map((x) => (
            <rect key={x} x={x - 2} y="22" width="4" height="19" rx="0.5" fill={accentColor} />
          ))}
          {/* Single front pleats */}
          <line x1="92" y1="40" x2="84" y2="256" stroke={highlight} strokeWidth="1.4" opacity="0.42" />
          <line x1="148" y1="40" x2="156" y2="256" stroke={highlight} strokeWidth="1.4" opacity="0.42" />
          {/* Side pockets & fly */}
          <path d="M74 42 L68 82" stroke={shadow} strokeWidth="1.6" opacity="0.5" />
          <path d="M166 42 L172 82" stroke={shadow} strokeWidth="1.6" opacity="0.5" />
          <line x1="120" y1="40" x2="120" y2="92" stroke={shadow} strokeWidth="1.5" opacity="0.5" />
        </g>
      )}

      {kind === 'chinos' && (
        <g>
          <path
            d="M68 24 H172 L178 258 H135 L120 106 L105 258 H62 Z"
            fill={`url(#${gradId})`}
            stroke={stroke}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <rect x="68" y="24" width="104" height="15" fill={accentColor} opacity="0.6" />
          {[84, 110, 130, 156].map((x) => (
            <rect key={x} x={x - 2} y="23" width="4" height="17" fill={accentColor} />
          ))}
          {/* Slant pockets */}
          <path d="M70 46 L86 72" stroke={shadow} strokeWidth="1.5" opacity="0.45" />
          <path d="M170 46 L154 72" stroke={shadow} strokeWidth="1.5" opacity="0.45" />
          <line x1="120" y1="39" x2="120" y2="96" stroke={shadow} strokeWidth="1.4" opacity="0.45" />
          {/* Rolled minimalist cuff */}
          <rect x="62" y="244" width="43" height="14" fill={accentColor} opacity="0.42" />
          <rect x="135" y="244" width="43" height="14" fill={accentColor} opacity="0.42" />
        </g>
      )}

      {kind === 'sunglasses' && (
        <g transform={isOverlay ? 'translate(0, 72)' : 'translate(0, 66)'}>
          {/* Left & right acetate frames */}
          <rect x="26" y="42" width="76" height="54" rx="14" fill={color} stroke={accentColor} strokeWidth="2.5" />
          <rect x="138" y="42" width="76" height="54" rx="14" fill={color} stroke={accentColor} strokeWidth="2.5" />
          {/* Keyhole bridge */}
          <path d="M100 58 Q120 46 140 58 L138 72 Q120 60 102 72 Z" fill={color} />
          {/* Polarized dark lenses */}
          <rect x="34" y="50" width="60" height="38" rx="9" fill="#131619" opacity="0.88" />
          <rect x="146" y="50" width="60" height="38" rx="9" fill="#131619" opacity="0.88" />
          {/* Crisp studio reflection */}
          <path d="M44 54 L64 54 L46 84 L38 84 Z" fill="#FFFFFF" opacity="0.18" />
          <path d="M156 54 L176 54 L158 84 L150 84 Z" fill="#FFFFFF" opacity="0.18" />
          {/* Tiny silver hinge pins */}
          <circle cx="31" cy="56" r="2" fill="#D5D4CE" />
          <circle cx="209" cy="56" r="2" fill="#D5D4CE" />
        </g>
      )}
    </svg>
  );
}
