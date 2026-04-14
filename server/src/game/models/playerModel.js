import { PLAYER_COLORS, createPlayerSpawn, formatPlayerName } from "../../../../shared/game/index.js";

export function createPlayer(playerIndex, playerId) {
  const spawn = createPlayerSpawn(playerIndex);

  return {
    id: playerId,
    name: formatPlayerName(playerIndex),
    color: PLAYER_COLORS[playerIndex % PLAYER_COLORS.length],
    x: spawn.x,
    y: spawn.y,
    angle: 0,
    lastProcessedInput: -1
  };
}
