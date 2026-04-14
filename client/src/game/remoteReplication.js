import {
  createRemotePlayerView,
  snapRemotePlayerView,
  updateRemotePlayerView
} from "../models/playerViewModel.js";

export function setRemoteInterpolationEnabled(state, isEnabled) {
  state.settings.remoteInterpolationEnabled = isEnabled;

  if (!isEnabled) {
    snapRemotePlayersToLatest(state);
  }
}

export function applySnapshot(state, players, onLocalPlayerSnapshot) {
  const seenPlayerIds = new Set();
  let playerCount = 0;

  players.forEach((player) => {
    playerCount += 1;
    seenPlayerIds.add(player.id);

    if (player.id === state.localPlayerId) {
      onLocalPlayerSnapshot(player);
      return;
    }

    const existingRemotePlayer = state.remotePlayers.get(player.id);

    if (existingRemotePlayer) {
      updateRemotePlayerView(existingRemotePlayer, player);

      if (!state.settings.remoteInterpolationEnabled) {
        snapRemotePlayerView(existingRemotePlayer);
      }

      return;
    }

    state.remotePlayers.set(player.id, createRemotePlayerView(player));
  });

  state.remotePlayers.forEach((remotePlayer, playerId) => {
    if (!seenPlayerIds.has(playerId)) {
      state.remotePlayers.delete(playerId);
    }
  });

  return playerCount;
}

export function updateRemotePlayers(state, dt) {
  if (!state.settings.remoteInterpolationEnabled) {
    snapRemotePlayersToLatest(state);
    return;
  }

  state.remotePlayers.forEach((remotePlayer) => {
    const blend = 1 - Math.exp(-12 * dt);
    remotePlayer.renderX += (remotePlayer.targetX - remotePlayer.renderX) * blend;
    remotePlayer.renderY += (remotePlayer.targetY - remotePlayer.renderY) * blend;
    remotePlayer.renderAngle = lerpAngle(remotePlayer.renderAngle, remotePlayer.targetAngle, blend);
  });
}

export function snapRemotePlayersToLatest(state) {
  state.remotePlayers.forEach((remotePlayer) => {
    snapRemotePlayerView(remotePlayer);
  });
}

function lerpAngle(from, to, alpha) {
  const delta = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return from + delta * alpha;
}
