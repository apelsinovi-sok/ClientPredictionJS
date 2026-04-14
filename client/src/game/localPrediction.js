import { simulatePlayerState } from "/shared/game/index.js";
import { clonePlayerState } from "../models/playerViewModel.js";

export function setPredictionEnabled(state, isEnabled) {
  state.settings.predictionEnabled = isEnabled;
  state.pendingInputs.length = 0;

  if (state.authoritativePlayer) {
    state.predictedPlayer = clonePlayerState(state.authoritativePlayer);
  }
}

export function reconcileLocalPlayer(state, serverPlayer) {
  const previousPredictedX = state.predictedPlayer?.x ?? serverPlayer.x;
  const previousPredictedY = state.predictedPlayer?.y ?? serverPlayer.y;

  state.authoritativePlayer = clonePlayerState(serverPlayer);
  state.predictedPlayer = clonePlayerState(serverPlayer);

  while (state.pendingInputs.length > 0 && state.pendingInputs[0].seq <= serverPlayer.lastProcessedInput) {
    state.pendingInputs.shift();
  }

  if (!state.settings.predictionEnabled) {
    return "Off";
  }

  state.pendingInputs.forEach((input) => {
    Object.assign(state.predictedPlayer, simulatePlayerState(state.predictedPlayer, input.moveX, input.moveY, input.dt));
  });

  const rollbackDistance = Math.hypot(
    state.predictedPlayer.x - previousPredictedX,
    state.predictedPlayer.y - previousPredictedY
  );

  return `${rollbackDistance.toFixed(1)} px`;
}

export function tickLocalPlayer(state, { dt, inputController, isTransportOpen, sendInput }) {
  if (!state.localPlayerId || !isTransportOpen) {
    return;
  }

  if (!state.predictedPlayer && state.authoritativePlayer) {
    state.predictedPlayer = clonePlayerState(state.authoritativePlayer);
  }

  if (!state.predictedPlayer) {
    return;
  }

  const { moveX, moveY } = inputController.getMoveVector();
  const input = {
    type: "input",
    seq: state.timing.nextInputSequence,
    dt,
    moveX,
    moveY
  };

  state.timing.nextInputSequence += 1;

  if (state.settings.predictionEnabled) {
    state.pendingInputs.push(input);
    Object.assign(state.predictedPlayer, simulatePlayerState(state.predictedPlayer, moveX, moveY, dt));
  }

  sendInput(input);
}
