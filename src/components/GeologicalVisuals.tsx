import React from 'react';
import { motion } from 'motion/react';
import { TERRITORIES, Territory, TerritoryProfile } from '../data/lualabaData';

export const DrcFlagRibbon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex h-1 w-full overflow-hidden ${className}`} aria-hidden="true">
    <span className="h-full flex-1 bg-[#007FFF]" />
    <span className="h-full w-1/5 bg-[#F7D618]" />
    <span className="h-full flex-1 bg-[#CE1021]" />
  </div>
);

export const NewsCardIllustration: React.FC<{
  theme: 'stratigraphy' | 'inspection' | 'artisanal' | 'laboratory' | 'cadastre';
}> = ({ theme }) => {
  if (theme === 'stratigraphy') {
    return (
      <svg viewBox="0 0 400 240" className="h-full w-full bg-slate-900" role="img" aria-label="Coupe stratigraphique du Lualaba">
        <defs>
          <linearGradient id="strati-sky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#003A75" />
          </linearGradient>
        </defs>
        <rect width="400" height="240" fill="url(#strati-sky)" />
        {/* Geological strata waves */}
        <path d="M0 90 Q110 70 210 95 T400 82 L400 240 L0 240 Z" fill="#1E293B" />
        <path d="M0 125 Q130 105 240 132 T400 118 L400 240 L0 240 Z" fill="#004E9E" fillOpacity="0.65" />
        <path d="M0 160 Q100 148 220 172 T400 155 L400 240 L0 240 Z" fill="#F7D618" fillOpacity="0.22" />
        <path d="M0 192 Q150 180 270 202 T400 188 L400 240 L0 240 Z" fill="#CE1021" fillOpacity="0.35" />
        {/* Borehole vertical lines */}
        <line x1="95" y1="40" x2="95" y2="215" stroke="#94A3B8" strokeWidth="1" strokeDasharray="4 4" />
        <line x1="215" y1="30" x2="215" y2="215" stroke="#F7D618" strokeWidth="1.5" strokeDasharray="3 3" />
        <line x1="315" y1="50" x2="315" y2="215" stroke="#94A3B8" strokeWidth="1" strokeDasharray="4 4" />
        <circle cx="215" cy="132" r="4.5" fill="#F7D618" />
        <circle cx="95" cy="122" r="3.5" fill="#007FFF" />
        <circle cx="315" cy="160" r="3.5" fill="#CE1021" />
        <text x="24" y="34" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono, monospace">
          COUPE SO–NE · GROUPE DES MINES (R-2)
        </text>
      </svg>
    );
  }

  if (theme === 'artisanal') {
    return (
      <svg viewBox="0 0 400 240" className="h-full w-full bg-slate-900" role="img" aria-label="Encadrement des zones d'exploitation artisanale">
        <rect width="400" height="240" fill="#0F172A" />
        <g stroke="#1E293B" strokeWidth="1">
          <line x1="0" y1="60" x2="400" y2="60" />
          <line x1="0" y1="120" x2="400" y2="120" />
          <line x1="0" y1="180" x2="400" y2="180" />
          <line x1="100" y1="0" x2="100" y2="240" />
          <line x1="200" y1="0" x2="200" y2="240" />
          <line x1="300" y1="0" x2="300" y2="240" />
        </g>
        <polygon points="90,170 155,75 235,75 295,170" fill="#007FFF" fillOpacity="0.18" stroke="#007FFF" strokeWidth="2" />
        <polygon points="145,155 185,95 250,95 280,155" fill="#F7D618" fillOpacity="0.15" stroke="#F7D618" strokeWidth="1.5" />
        <circle cx="155" cy="75" r="4" fill="#F7D618" />
        <circle cx="235" cy="75" r="4" fill="#F7D618" />
        <circle cx="295" cy="170" r="4" fill="#CE1021" />
        <circle cx="90" cy="170" r="4" fill="#007FFF" />
        <text x="24" y="34" fill="#CBD5E1" fontSize="10" fontFamily="JetBrains Mono, monospace">
          PÉRIMÈTRE ZEA · TRAÇABILITÉ SAEMAPE
        </text>
      </svg>
    );
  }

  if (theme === 'laboratory') {
    return (
      <svg viewBox="0 0 400 240" className="h-full w-full bg-slate-900" role="img" aria-label="Statistiques de production minière">
        <rect width="400" height="240" fill="#0B192C" />
        <rect x="44" y="135" width="38" height="65" rx="3" fill="#007FFF" fillOpacity="0.85" />
        <rect x="102" y="112" width="38" height="88" rx="3" fill="#007FFF" />
        <rect x="160" y="90" width="38" height="110" rx="3" fill="#007FFF" />
        <rect x="218" y="68" width="38" height="132" rx="3" fill="#F7D618" />
        <rect x="276" y="48" width="38" height="152" rx="3" fill="#CE1021" />
        <path d="M63 128 L121 104 L179 82 L237 60 L295 40" fill="none" stroke="#FFFFFF" strokeWidth="2" />
        <circle cx="295" cy="40" r="4.5" fill="#F7D618" />
        <text x="24" y="34" fill="#CBD5E1" fontSize="10" fontFamily="JetBrains Mono, monospace">
          INDICE CUIVRE &amp; COBALT · 2021–2026
        </text>
      </svg>
    );
  }

  if (theme === 'cadastre') {
    return (
      <svg viewBox="0 0 400 240" className="h-full w-full bg-slate-900" role="img" aria-label="Cadastre minier provincial">
        <rect width="400" height="240" fill="#111827" />
        <g stroke="#334155" strokeWidth="1" fill="none">
          <rect x="55" y="55" width="75" height="65" />
          <rect x="130" y="55" width="75" height="65" />
          <rect x="205" y="55" width="75" height="65" />
          <rect x="55" y="120" width="75" height="65" />
          <rect x="130" y="120" width="75" height="65" fill="#007FFF" fillOpacity="0.22" stroke="#007FFF" strokeWidth="2" />
          <rect x="205" y="120" width="75" height="65" fill="#F7D618" fillOpacity="0.18" stroke="#F7D618" strokeWidth="1.5" />
          <rect x="280" y="85" width="70" height="75" fill="#CE1021" fillOpacity="0.2" stroke="#CE1021" strokeWidth="1.5" />
        </g>
        <text x="24" y="34" fill="#CBD5E1" fontSize="10" fontFamily="JetBrains Mono, monospace">
          CARRÉS MINIERS · GUICHET UNIQUE
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 400 240" className="h-full w-full bg-slate-900" role="img" aria-label="Inspection géologique à Dilolo">
      <rect width="400" height="240" fill="#0F172A" />
      <circle cx="200" cy="128" r="78" fill="none" stroke="#007FFF" strokeOpacity="0.35" strokeWidth="1.5" />
      <circle cx="200" cy="128" r="52" fill="none" stroke="#F7D618" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="4 4" />
      <circle cx="200" cy="128" r="24" fill="#CE1021" fillOpacity="0.25" stroke="#CE1021" strokeWidth="2" />
      <line x1="100" y1="128" x2="300" y2="128" stroke="#64748B" strokeWidth="1" />
      <line x1="200" y1="40" x2="200" y2="216" stroke="#64748B" strokeWidth="1" />
      <text x="24" y="34" fill="#CBD5E1" fontSize="10" fontFamily="JetBrains Mono, monospace">
        SECTEUR KISENGE · MANGANÈSE (MN)
      </text>
    </svg>
  );
};

export const ReportCoverArtwork: React.FC<{
  accessionCode: string;
  title: string;
  category: string;
  accent: 'blue' | 'gold' | 'red';
  compact?: boolean;
}> = ({ accessionCode, title, category, accent, compact = false }) => {
  const palette = {
    blue: { bg: 'from-[#004E9E] to-[#0B2240]', stripe: 'bg-[#007FFF]', badge: 'text-[#F7D618]' },
    gold: { bg: 'from-[#1E293B] to-[#0F172A]', stripe: 'bg-[#F7D618]', badge: 'text-[#F7D618]' },
    red: { bg: 'from-[#6B0A14] to-[#1E1B24]', stripe: 'bg-[#CE1021]', badge: 'text-[#F7D618]' },
  }[accent];

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden rounded-lg bg-gradient-to-br ${palette.bg} text-white shadow-md ${
        compact ? 'aspect-[3/4] p-4' : 'aspect-[3/4] p-6'
      }`}
    >
      {/* Top DRC flag strip */}
      <div className="absolute inset-x-0 top-0 flex h-1.5">
        <span className="flex-1 bg-[#007FFF]" />
        <span className="w-6 bg-[#F7D618]" />
        <span className="flex-1 bg-[#CE1021]" />
      </div>

      {/* Subtle topographic grid lines */}
      <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-15" viewBox="0 0 200 260" aria-hidden="true">
        <circle cx="165" cy="55" r="75" fill="none" stroke="white" strokeWidth="0.8" />
        <circle cx="165" cy="55" r="52" fill="none" stroke="white" strokeWidth="0.8" />
        <circle cx="165" cy="55" r="28" fill="none" stroke="white" strokeWidth="0.8" />
        <path d="M0 190 Q80 165 140 205 T200 185" fill="none" stroke="white" strokeWidth="1" />
        <path d="M0 212 Q90 190 155 225 T200 208" fill="none" stroke="white" strokeWidth="1" />
      </svg>

      <div className="relative z-10 pt-1">
        <p className={`font-mono ${compact ? 'text-[9px]' : 'text-[11px]'} tracking-wider ${palette.badge}`}>
          {accessionCode}
        </p>
        <p className={`mt-1 uppercase tracking-wider text-slate-300 ${compact ? 'text-[9px]' : 'text-[10px]'}`}>
          {category}
        </p>
      </div>

      <div className="relative z-10 my-auto">
        <div className={`mb-2 h-0.5 w-8 ${palette.stripe}`} />
        <h4
          className={`font-display tracking-tight font-semibold leading-snug text-white ${
            compact ? 'line-clamp-4 text-xs' : 'line-clamp-4 text-lg'
          }`}
        >
          {title}
        </h4>
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-2.5 text-[10px] text-slate-300">
        <span className="truncate font-medium">DPMG Lualaba</span>
        <span className="font-mono text-[9px] text-slate-400">KOLWEZI</span>
      </div>
    </div>
  );
};

export const LualabaInteractiveMap: React.FC<{
  selectedTerritory: Territory | null;
  onSelectTerritory: (territory: Territory) => void;
  territories?: TerritoryProfile[];
}> = ({ selectedTerritory, onSelectTerritory, territories = TERRITORIES }) => {
  return (
    <div className="relative w-full">
      <svg
        viewBox="0 0 380 245"
        className="h-auto w-full drop-shadow-sm"
        role="img"
        aria-label="Carte administrative de la Province du Lualaba et ses territoires miniers"
      >
        {/* Stylized Province du Lualaba outline */}
        <path
          d="M95 28 L158 22 L192 52 L212 92 L255 112 L338 118 L345 162 L305 198 L258 222 L195 225 L138 206 L74 218 L38 188 L46 135 L78 96 L84 52 Z"
          fill="#1E3A5F"
          fillOpacity="0.65"
          stroke="#007FFF"
          strokeWidth="1.5"
        />
        {/* Internal territory boundaries */}
        <path d="M84 96 L192 98 L212 145 L140 165 L46 142" fill="none" stroke="#60A5FA" strokeOpacity="0.28" strokeWidth="1" strokeDasharray="3 3" />
        <path d="M192 98 L255 112 L252 178 L212 222" fill="none" stroke="#60A5FA" strokeOpacity="0.28" strokeWidth="1" strokeDasharray="3 3" />
        <path d="M255 112 L292 162 L272 212" fill="none" stroke="#60A5FA" strokeOpacity="0.28" strokeWidth="1" strokeDasharray="3 3" />

        {/* Mining railway / corridor hint */}
        <path
          d="M52 192 Q145 186 215 192 T320 155"
          fill="none"
          stroke="#F7D618"
          strokeOpacity="0.35"
          strokeWidth="1.25"
          strokeDasharray="4 4"
        />

        {territories.map((t) => {
          const isSelected = selectedTerritory === t.name;
          const isCapital = t.name === 'Kolwezi';
          return (
            <g
              key={t.name}
              className="cursor-pointer"
              onClick={() => onSelectTerritory(t.name)}
              role="button"
              tabIndex={0}
              aria-label={`Territoire de ${t.name}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectTerritory(t.name);
                }
              }}
            >
              {isSelected && (
                <motion.circle
                  cx={t.coordinates.x}
                  cy={t.coordinates.y}
                  r={14}
                  fill="#007FFF"
                  fillOpacity={0.25}
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.2 }}
                />
              )}
              <circle
                cx={t.coordinates.x}
                cy={t.coordinates.y}
                r={isCapital ? 6.5 : 5}
                fill={isSelected ? '#F7D618' : isCapital ? '#CE1021' : '#007FFF'}
                stroke="#FFFFFF"
                strokeWidth="1.5"
              />
              <text
                x={t.coordinates.x}
                y={t.coordinates.y - 10}
                textAnchor="middle"
                fill={isSelected ? '#F7D618' : '#E2E8F0'}
                fontSize={isCapital ? '10.5' : '9.5'}
                fontWeight={isCapital || isSelected ? '700' : '500'}
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                {t.name}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
