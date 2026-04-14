import { createDirectionalInputState } from "../models/directionalInputModel.js";

export function createClientState({ predictionEnabled, remoteInterpolationEnabled, simulatedLatencyMs }) {
  return {
    localPlayerId: null,
    predictedPlayer: null,
    authoritativePlayer: null,
    remotePlayers: new Map(),
    pendingInputs: [],
    controls: {
      keyboard: createDirectionalInputState(),
      touch: createDirectionalInputState(),
      activeTouchPointers: new Map()
    },
    network: {
      rttMs: null
    },
    timing: {
      lastFrameTime: performance.now(),
      nextInputSequence: 0
    },
    settings: {
      predictionEnabled,
      remoteInterpolationEnabled,
      simulatedLatencyMs
    }
  };
}

export function resetClientRuntimeState(state) {
  state.remotePlayers.clear();
  state.pendingInputs.length = 0;
  state.localPlayerId = null;
  state.predictedPlayer = null;
  state.authoritativePlayer = null;
  state.network.rttMs = null;
  state.timing.nextInputSequence = 0;
}
