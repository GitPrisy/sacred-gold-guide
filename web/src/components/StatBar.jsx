const MAX_STAT = 255;

const COLOR_MAP = {
  hp: 'bg-emerald-500',
  attack: 'bg-red-500',
  defense: 'bg-orange-500',
  'special-attack': 'bg-sky-500',
  'special-defense': 'bg-teal-400',
  speed: 'bg-pink-500',
};

const LABELS = {
  hp: 'HP',
  attack: 'Atk',
  defense: 'Def',
  'special-attack': 'SpA',
  'special-defense': 'SpD',
  speed: 'Spe',
};

export function StatBar({ statKey, value }) {
  if (value == null) return null;
  const width = Math.min(100, Math.round((value / MAX_STAT) * 100));
  const color = COLOR_MAP[statKey] ?? 'bg-neutral-500';
  const label = LABELS[statKey] ?? statKey;

  return (
    <div className="flex items-center gap-2 text-xs text-neutral-300">
      <span className="w-8 text-right font-semibold text-neutral-200">
        {label}
      </span>
      <div className="flex-1 h-2 rounded-full bg-neutral-800 overflow-hidden">
        <div
          className={`h-full ${color}`}
          style={{ width: `${width}%` }}
        />
      </div>
      <span className="w-10 text-right tabular-nums">{value}</span>
    </div>
  );
}

