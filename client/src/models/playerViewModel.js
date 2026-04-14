export function clonePlayerState(player) {
  return { ...player };
}

export function createRemotePlayerView(serverPlayer) {
  return {
    ...clonePlayerState(serverPlayer),
    renderX: serverPlayer.x,
    renderY: serverPlayer.y,
    renderAngle: serverPlayer.angle,
    targetX: serverPlayer.x,
    targetY: serverPlayer.y,
    targetAngle: serverPlayer.angle
  };
}

export function updateRemotePlayerView(remotePlayerView, serverPlayer) {
  remotePlayerView.targetX = serverPlayer.x;
  remotePlayerView.targetY = serverPlayer.y;
  remotePlayerView.targetAngle = serverPlayer.angle;
  remotePlayerView.color = serverPlayer.color;
  remotePlayerView.name = serverPlayer.name;
}

export function snapRemotePlayerView(remotePlayerView) {
  remotePlayerView.renderX = remotePlayerView.targetX;
  remotePlayerView.renderY = remotePlayerView.targetY;
  remotePlayerView.renderAngle = remotePlayerView.targetAngle;
}
