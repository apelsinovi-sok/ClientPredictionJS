export function createWelcomeMessage(playerId, world) {
  return {
    type: "welcome",
    id: playerId,
    world
  };
}

export function createSnapshotMessage(players) {
  return {
    type: "snapshot",
    serverTime: Date.now(),
    players: players.map(serializePlayer)
  };
}

export function createPongMessage(echoedAt) {
  return {
    type: "pong",
    echoedAt
  };
}

function serializePlayer(player) {
  return {
    id: player.id,
    name: player.name,
    color: player.color,
    x: player.x,
    y: player.y,
    angle: player.angle,
    lastProcessedInput: player.lastProcessedInput
  };
}
