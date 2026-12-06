// Custom crisp scientific SVG specimen illustrations for interactive genetics & biotech labs

export function WatermelonSVG({
  shape,
  size = 64,
}: {
  shape: 'round' | 'elongated';
  size?: number;
}) {
  if (shape === 'round') {
    return (
      <svg width={size} height={size} viewBox="0 0 80 80" aria-label="Semangka bulat">
        <circle cx="40" cy="40" r="30" fill="#15803d" stroke="#84cc16" strokeWidth="2" />
        <path d="M26 14 Q32 40 26 66" fill="none" stroke="#052e16" strokeWidth="4" strokeLinecap="round" />
        <path d="M40 10 Q44 40 40 70" fill="none" stroke="#052e16" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M54 14 Q48 40 54 66" fill="none" stroke="#052e16" strokeWidth="4" strokeLinecap="round" />
        <circle cx="30" cy="28" r="5" fill="#bbf7d0" fillOpacity="0.25" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 96 64" aria-label="Semangka lonjong">
      <ellipse cx="48" cy="32" rx="40" ry="20" fill="#166534" stroke="#38bdf8" strokeWidth="2" />
      <path d="M16 24 Q48 18 80 24" fill="none" stroke="#052e16" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M12 32 Q48 30 84 32" fill="none" stroke="#052e16" strokeWidth="4" strokeLinecap="round" />
      <path d="M16 40 Q48 46 80 40" fill="none" stroke="#052e16" strokeWidth="3.5" strokeLinecap="round" />
      <ellipse cx="32" cy="24" rx="8" ry="3" fill="#bbf7d0" fillOpacity="0.22" />
    </svg>
  );
}

export function RabbitSVG({
  coat,
  size = 76,
}: {
  coat: 'black' | 'intermediate' | 'white';
  size?: number;
}) {
  const fill = coat === 'black' ? '#1e293b' : coat === 'intermediate' ? '#64748b' : '#f1f5f9';
  const stroke = coat === 'black' ? '#38bdf8' : coat === 'intermediate' ? '#a855f7' : '#94a3b8';
  const earInner = coat === 'white' ? '#fda4af' : '#94a3b8';
  const eye = coat === 'white' ? '#e11d48' : '#38bdf8';

  return (
    <svg width={size} height={size} viewBox="0 0 88 88" aria-label={`Kelinci ${coat}`}>
      {/* Ears */}
      <ellipse cx="32" cy="24" rx="6" ry="18" transform="rotate(-10 32 24)" fill={fill} stroke={stroke} strokeWidth="2" />
      <ellipse cx="32" cy="24" rx="2.5" ry="11" transform="rotate(-10 32 24)" fill={earInner} fillOpacity="0.55" />
      <ellipse cx="48" cy="23" rx="6" ry="18" transform="rotate(8 48 23)" fill={fill} stroke={stroke} strokeWidth="2" />
      <ellipse cx="48" cy="23" rx="2.5" ry="11" transform="rotate(8 48 23)" fill={earInner} fillOpacity="0.55" />
      {/* Body */}
      <ellipse cx="48" cy="60" rx="22" ry="16" fill={fill} stroke={stroke} strokeWidth="2" />
      {/* Tail */}
      <circle cx="71" cy="58" r="6" fill={fill} stroke={stroke} strokeWidth="1.5" />
      {/* Head */}
      <circle cx="37" cy="46" r="14" fill={fill} stroke={stroke} strokeWidth="2" />
      {/* Eye & Nose */}
      <circle cx="31" cy="44" r="2.2" fill={eye} />
      <circle cx="24" cy="48" r="2" fill="#f472b6" />
    </svg>
  );
}

export function CatSVG({
  fur,
  bodySize,
  size = 84,
}: {
  fur: 'black' | 'white';
  bodySize: 'large' | 'small';
  size?: number;
}) {
  const fill = fur === 'black' ? '#1e293b' : '#f8fafc';
  const stroke = fur === 'black' ? '#38bdf8' : '#94a3b8';
  const scale = bodySize === 'large' ? 1 : 0.78;

  return (
    <svg width={size} height={size} viewBox="0 0 96 96" aria-label={`Kucing ${fur} tubuh ${bodySize}`}>
      <g transform={`translate(${48 * (1 - scale)}, ${48 * (1 - scale)}) scale(${scale})`}>
        {/* Tail */}
        <path d="M68 68 Q84 58 80 42" fill="none" stroke={stroke} strokeWidth="5" strokeLinecap="round" />
        {/* Body */}
        <ellipse cx="52" cy="64" rx="22" ry="15" fill={fill} stroke={stroke} strokeWidth="2" />
        {/* Head */}
        <circle cx="34" cy="44" r="14" fill={fill} stroke={stroke} strokeWidth="2" />
        {/* Ears */}
        <polygon points="22,36 24,20 33,31" fill={fill} stroke={stroke} strokeWidth="2" />
        <polygon points="35,31 44,20 46,36" fill={fill} stroke={stroke} strokeWidth="2" />
        {/* Eyes */}
        <circle cx="29" cy="43" r="2.1" fill="#84cc16" />
        <circle cx="39" cy="43" r="2.1" fill="#84cc16" />
        {/* Nose */}
        <polygon points="32,48 36,48 34,51" fill="#f472b6" />
      </g>
    </svg>
  );
}

export function GuineaPigSVG({
  fur,
  hairLength,
  size = 84,
}: {
  fur: 'brown' | 'white';
  hairLength: 'short' | 'long';
  size?: number;
}) {
  const fill = fur === 'brown' ? '#78350f' : '#f1f5f9';
  const stroke = fur === 'brown' ? '#f59e0b' : '#38bdf8';

  return (
    <svg width={size} height={size} viewBox="0 0 96 80" aria-label={`Marmot ${fur} rambut ${hairLength}`}>
      {hairLength === 'long' && (
        <path
          d="M22 46 L14 54 L26 56 L18 64 L36 62 L46 66 L58 63 L72 65 L78 56 L86 52 L76 42 L82 32 L68 28 L52 24 L32 26 Z"
          fill={fill}
          fillOpacity="0.55"
          stroke={stroke}
          strokeWidth="1.5"
          strokeDasharray="3 2"
        />
      )}
      <ellipse cx="50" cy="46" rx="28" ry="18" fill={fill} stroke={stroke} strokeWidth="2.2" />
      <circle cx="28" cy="42" r="13" fill={fill} stroke={stroke} strokeWidth="2.2" />
      <ellipse cx="34" cy="31" rx="4" ry="5" fill={fill} stroke={stroke} strokeWidth="1.8" />
      <circle cx="23" cy="40" r="2.2" fill={fur === 'white' ? '#e11d48' : '#0f172a'} />
      <circle cx="16" cy="44" r="2" fill="#f472b6" />
    </svg>
  );
}
