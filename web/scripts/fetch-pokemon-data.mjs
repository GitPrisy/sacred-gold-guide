import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const TRAINERS_PATH = resolve(process.cwd(), 'src/data/trainers.json');
const OUTPUT_PATH = resolve(process.cwd(), 'src/data/pokemon.json');

const POKEAPI_BASE = 'https://pokeapi.co/api/v2';

function loadTrainers() {
  const raw = readFileSync(TRAINERS_PATH, 'utf8');
  return JSON.parse(raw);
}

function normaliseSpeciesName(species) {
  let name = species.trim();

  // Remove gender symbols and extra punctuation
  name = name.replace(/[♀♂]/g, '');

  // Common special cases
  const overrides = {
    "Farfetch'd": 'farfetchd',
    'Mr. Mime': 'mr-mime',
    'Mime Jr.': 'mime-jr',
    'Nidoran♀': 'nidoran-f',
    'Nidoran♂': 'nidoran-m',
    'Ho-oh': 'ho-oh',
  };
  if (overrides[name]) return overrides[name];

  return name.toLowerCase().replace(/[^a-z0-9-]/g, '-');
}

async function fetchPokemon(name) {
  const res = await fetch(`${POKEAPI_BASE}/pokemon/${name}`);
  if (!res.ok) {
    // eslint-disable-next-line no-console
    console.warn(`Failed to fetch pokemon ${name}: ${res.status}`);
    return null;
  }
  const data = await res.json();
  return {
    id: data.id,
    name: data.name,
    types: data.types.map((t) => t.type.name),
    stats: Object.fromEntries(
      data.stats.map((s) => [s.stat.name, s.base_stat]),
    ),
    sprite: data.sprites.versions?.['generation-iv']?.['heartgold-soulsilver']?.front_default
      ?? data.sprites.front_default
      ?? null,
  };
}

async function main() {
  const trainersData = loadTrainers();
  const speciesSet = new Set();

  for (const location of trainersData.locations) {
    for (const trainer of location.trainers) {
      for (const team of trainer.teams) {
        for (const mon of team.pokemon) {
          if (mon.species) {
            speciesSet.add(mon.species);
          }
        }
      }
    }
  }

  const speciesList = Array.from(speciesSet).sort();
  const result = {};

  for (const species of speciesList) {
    const apiName = normaliseSpeciesName(species);
    // eslint-disable-next-line no-console
    console.log(`Fetching ${species} -> ${apiName}`);
    const info = await fetchPokemon(apiName);
    if (info) {
      result[species] = info;
    }
  }

  writeFileSync(OUTPUT_PATH, JSON.stringify(result, null, 2), 'utf8');
  // eslint-disable-next-line no-console
  console.log(`Wrote pokemon data to ${OUTPUT_PATH}`);
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exitCode = 1;
});

