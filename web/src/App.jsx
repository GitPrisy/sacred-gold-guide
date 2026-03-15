import trainersData from './data/trainers.json';
import itemsByLocationData from './data/items-by-location.json';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { LocationSection } from './components/LocationSection';
import { StarterProvider } from './context/StarterContext';

function buildLocationsWithItems() {
  const trainerLocs = trainersData.locations ?? [];
  const itemsMap = itemsByLocationData && typeof itemsByLocationData === 'object' && !Array.isArray(itemsByLocationData)
    ? itemsByLocationData
    : {};
  const seen = new Set(trainerLocs.map((l) => l.name));
  const merged = trainerLocs.map((loc) => ({
    ...loc,
    items: itemsMap[loc.name] ?? [],
  }));
  for (const name of Object.keys(itemsMap)) {
    if (!seen.has(name) && (itemsMap[name]?.length ?? 0) > 0) {
      seen.add(name);
      merged.push({ name, trainers: [], items: itemsMap[name] });
    }
  }
  return merged;
}

function App() {
  const locations = buildLocationsWithItems();

  return (
    <StarterProvider>
      <div className="flex h-screen flex-col overflow-hidden bg-surface text-neutral-100">
        <Header />
        <main className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 gap-4 px-4 py-4">
          <Sidebar locations={locations} />
          <section className="min-h-0 flex-1 space-y-10 overflow-y-auto overflow-x-hidden pb-10">
            {locations.map((loc) => (
              <LocationSection key={loc.name} location={loc} />
            ))}
          </section>
        </main>
      </div>
    </StarterProvider>
  );
}

export default App;

