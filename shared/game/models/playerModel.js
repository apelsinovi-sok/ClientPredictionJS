import { WORLD_HEIGHT, WORLD_PADDING, WORLD_WIDTH } from "../constants.js";

export function createPlayerSpawn(index) {
  const columns = 4;
  const rows = 2;
  const slot = index % (columns * rows);
  const column = slot % columns;
  const row = Math.floor(slot / columns);
  const minX = WORLD_PADDING + 52;
  const maxX = WORLD_WIDTH - WORLD_PADDING - 52;
  const minY = WORLD_PADDING + 52;
  const maxY = WORLD_HEIGHT - WORLD_PADDING - 52;
  const xStep = columns === 1 ? 0 : (maxX - minX) / (columns - 1);
  const yStep = rows === 1 ? 0 : (maxY - minY) / (rows - 1);

  return {
    x: Math.round(minX + column * xStep),
    y: Math.round(minY + row * yStep)
  };
}

export function formatPlayerName(index) {
  return `P${index + 1}`;
}
