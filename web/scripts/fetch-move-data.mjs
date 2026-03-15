import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const TRAINERS_PATH = resolve(process.cwd(), 'src/data/trainers.json');
const OUTPUT_PATH = resolve(process.cwd(), 'src/data/moves.json');

const POKEAPI_BASE = 'https://pokeapi.co/api/v2';

function loadTrainers() {
  const raw = readFileSync(TRAINERS_PATH, 'utf8');
  return JSON.parse(raw);
}

function normaliseMoveName(move) {
  let name = move.trim();

  const overrides = {
    'SonicBoom': 'sonic-boom',
    'DragonBreath': 'dragon-breath',
    'Mud Slap': 'mud-slap',
    'U-Turn': 'u-turn',
  };
  if (overrides[name]) return overrides[name];

  return name.toLowerCase().replace(/[^a-z0-9-]/g, '-');
}

async function fetchMove(name) {
  const res = await fetch(`${POKEAPI_BASE}/move/${name}`);
  if (!res.ok) {
    // eslint-disable-next-line no-console
    console.warn(`Failed to fetch move ${name}: ${res.status}`);
    return null;
  }
  const data = await res.json();
  return {
    name: data.name,
    type: data.type.name,
    power: data.power,
    damage_class: data.damage_class.name,
  };
}

async function main() {
  const trainersData = loadTrainers();
  const movesSet = new Set();

  for (const location of trainersData.locations) {
    for (const trainer of location.trainers) {
      for (const team of trainer.teams) {
        for (const mon of team.pokemon) {
          if (Array.isArray(mon.moves)) {
            for (const move of mon.moves) {
              movesSet.add(move);
            }
          }
        }
      }
    }
  }

  const moveList = Array.from(movesSet).sort();
  const result = {};

  for (const move of moveList) {
    const apiName = normaliseMoveName(move);
    // eslint-disable-next-line no-console
    console.log(`Fetching ${move} -> ${apiName}`);
    const info = await fetchMove(apiName);
    if (info) {
      result[move] = info;
    }
  }

  writeFileSync(OUTPUT_PATH, JSON.stringify(result, null, 2), 'utf8');
  // eslint-disable-next-line no-console
  console.log(`Wrote moves data to ${OUTPUT_PATH}`);
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exitCode = 1;
});

