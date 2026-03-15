import { TrainerCard } from './TrainerCard';

const CATEGORY_LABELS = {
  tm: 'TM',
  evolution: 'Evolución',
  key: 'Objeto clave',
  other: 'Otro',
};

export function LocationSection({ location }) {
  const hasTrainers = (location.trainers?.length ?? 0) > 0;
  const hasItems = (location.items?.length ?? 0) > 0;
  if (!hasTrainers && !hasItems) return null;

  const anchorId = location.name.replace(/\s+/g, '-');

  return (
    <section id={anchorId} className="scroll-mt-24 space-y-4">
      <header className="sticky top-0 z-10 mb-4 flex min-h-[3.5rem] items-center border-b border-neutral-600/60 bg-surface-overlay px-4 py-3 shadow-[0_1px_0_0_rgba(255,255,255,0.04)]">
        <h2 className="text-lg font-semibold tracking-tight text-neutral-50">
          {location.name}
        </h2>
      </header>
      {hasTrainers && (
        <div className="space-y-4">
          {location.trainers.map((trainer) => (
            <TrainerCard key={trainer.id} trainer={trainer} />
          ))}
        </div>
      )}
      {hasItems && (
        <div className="rounded-2xl border border-neutral-600/80 bg-surface-elevated/90 p-4 shadow-lg shadow-black/30">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-neutral-400">
            Objetos importantes
          </h3>
          <ul className="space-y-2">
            {location.items.map((item, idx) => (
              <li
                key={idx}
                className="flex flex-wrap items-baseline gap-2 rounded-lg bg-neutral-800/80 px-3 py-2 text-sm"
              >
                <span className="font-medium text-amber-200">{item.name}</span>
                <span className="rounded bg-neutral-700 px-1.5 py-0.5 text-xs text-neutral-300">
                  {CATEGORY_LABELS[item.category] ?? item.category}
                </span>
                {item.note && (
                  <span className="w-full text-neutral-400 sm:w-auto">{item.note}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

