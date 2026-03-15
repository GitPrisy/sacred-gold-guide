export function Sidebar({ locations }) {
  return (
    <aside className="hidden w-64 shrink-0 flex flex-col border-r border-neutral-700 bg-surface-overlay p-4 text-sm text-neutral-200 md:flex">
      <h2 className="mb-3 shrink-0 text-xs font-semibold uppercase tracking-wide text-neutral-400">
        Zonas
      </h2>
      <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto pr-2 text-sm">
        {locations.map((loc) => {
          const hasTrainers = (loc.trainers?.length ?? 0) > 0;
          const hasItems = (loc.items?.length ?? 0) > 0;
          if (!hasTrainers && !hasItems) return null;
          const anchorId = loc.name.replace(/\s+/g, '-');
          return (
            <button
              key={loc.name}
              type="button"
              onClick={() => {
                const el = document.getElementById(anchorId);
                if (el) {
                  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
              }}
              className="block w-full truncate rounded-md px-2 py-1 text-left text-neutral-200 hover:bg-neutral-800"
            >
              {loc.name}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}

