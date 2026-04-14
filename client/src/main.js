import { clamp } from "/shared/game/index.js";
import { getDomElements } from "./config/dom.js";
import { tickLocalPlayer, reconcileLocalPlayer, setPredictionEnabled } from "./game/localPrediction.js";
import { applySnapshot, setRemoteInterpolationEnabled, updateRemotePlayers } from "./game/remoteReplication.js";
import { createInputController } from "./input/createInputController.js";
import { createSocketTransport } from "./network/createSocketTransport.js";
import { createGameRenderer } from "./render/createGameRenderer.js";
import { createClientState, resetClientRuntimeState } from "./state/createClientState.js";
import {
  bindControlPanel,
  updateConnectionState,
  updateInterpolationState,
  updateLatency,
  updatePlayerCount,
  updatePredictionState,
  updateRollback,
  updateRtt
} from "./ui/controlPanel.js";

const elements = getDomElements();
const state = createClientState({
  predictionEnabled: elements.predictionToggleElement.checked,
  remoteInterpolationEnabled: elements.interpolationToggleElement.checked,
  simulatedLatencyMs: Number(elements.latencyRangeElement.value)
});
const renderer = createGameRenderer({
  canvas: elements.canvas,
  context: elements.context
});
const inputController = createInputController({
  touchControlElements: elements.touchControlElements,
  keyboardState: state.controls.keyboard,
  touchState: state.controls.touch,
  activeTouchPointers: state.controls.activeTouchPointers
});
const transport = createSocketTransport({
  getLatencyMs: () => state.settings.simulatedLatencyMs,
  onConnectionStateChange: (statusText) => updateConnectionState(elements, statusText),
  onDisconnect: handleDisconnect,
  onMessage: handleServerMessage
});
let reconnectTimerId = null;

bindControlPanel(elements, {
  onLatencyChange: (latencyMs) => {
    state.settings.simulatedLatencyMs = latencyMs;
    updateLatency(elements, latencyMs);
  },
  onPredictionToggle: (isEnabled) => {
    setPredictionEnabled(state, isEnabled);
    updatePredictionState(elements, isEnabled);
    updateRollback(elements, isEnabled ? "0 px" : "Off");
  },
  onInterpolationToggle: (isEnabled) => {
    setRemoteInterpolationEnabled(state, isEnabled);
    updateInterpolationState(elements, isEnabled);
  }
});

updateLatency(elements, state.settings.simulatedLatencyMs);
updatePredictionState(elements, state.settings.predictionEnabled);
updateInterpolationState(elements, state.settings.remoteInterpolationEnabled);
updateConnectionState(elements, "Connecting...");
updatePlayerCount(elements, 0);
updateRollback(elements, state.settings.predictionEnabled ? "0 px" : "Off");
updateRtt(elements, null);
connectTransport();
window.setInterval(sendPing, 1000);
requestAnimationFrame(frame);

function connectTransport() {
  if (reconnectTimerId !== null) {
    window.clearTimeout(reconnectTimerId);
    reconnectTimerId = null;
  }

  transport.connect(getSocketUrl());
}

function sendPing() {
  if (transport.isOpen()) {
    transport.send({ type: "ping", echoedAt: Date.now() });
  }
}

function frame(now) {
  const dt = clamp((now - state.timing.lastFrameTime) / 1000, 0, 1 / 15);
  state.timing.lastFrameTime = now;

  tickLocalPlayer(state, {
    dt,
    inputController,
    isTransportOpen: transport.isOpen(),
    sendInput: (payload) => transport.send(payload)
  });
  updateRemotePlayers(state, dt);
  renderer.render(state, now);
  updateRtt(elements, state.network.rttMs);

  requestAnimationFrame(frame);
}

function handleServerMessage(message) {
  if (message.type === "welcome") {
    state.localPlayerId = message.id;
    return;
  }

  if (message.type === "snapshot") {
    const playerCount = applySnapshot(state, message.players, (serverPlayer) => {
      const rollbackText = reconcileLocalPlayer(state, serverPlayer);
      updateRollback(elements, rollbackText);
    });

    updatePlayerCount(elements, playerCount);
    return;
  }

  if (message.type === "pong") {
    state.network.rttMs = Date.now() - Number(message.echoedAt);
  }
}

function handleDisconnect() {
  resetClientRuntimeState(state);
  inputController.reset();
  updatePlayerCount(elements, 0);
  updateRollback(elements, state.settings.predictionEnabled ? "0 px" : "Off");
  updateRtt(elements, null);

  reconnectTimerId = window.setTimeout(() => {
    connectTransport();
  }, 1000);
}

function getSocketUrl() {
  const protocol = location.protocol === "https:" ? "wss" : "ws";
  return `${protocol}://${location.host}`;
}
