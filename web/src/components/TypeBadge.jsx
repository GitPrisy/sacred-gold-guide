import { TYPE_COLORS } from '../utils/typeColors';

export function TypeBadge({ type }) {
  if (!type) return null;
  const key = type.toLowerCase();
  const bg = TYPE_COLORS[key] ?? '#4b5563';

  return (
    <span
      className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-neutral-900"
      style={{ backgroundColor: bg }}
    >
      {type}
    </span>
  );
}

