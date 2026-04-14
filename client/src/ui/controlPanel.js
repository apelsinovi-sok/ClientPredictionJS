export function bindControlPanel(elements, handlers) {
  elements.latencyRangeElement.addEventListener("input", () => {
    handlers.onLatencyChange(Number(elements.latencyRangeElement.value));
  });

  elements.predictionToggleElement.addEventListener("change", () => {
    handlers.onPredictionToggle(elements.predictionToggleElement.checked);
  });

  elements.interpolationToggleElement.addEventListener("change", () => {
    handlers.onInterpolationToggle(elements.interpolationToggleElement.checked);
  });
}

export function updateConnectionState(elements, statusText) {
  elements.connectionStateElement.textContent = statusText;
}

export function updateInterpolationState(elements, isEnabled) {
  elements.interpolationStateElement.textContent = isEnabled ? "On" : "Off";
}

export function updateLatency(elements, latencyMs) {
  elements.latencyValueElement.textContent = `${latencyMs} ms`;
}

export function updatePlayerCount(elements, playerCount) {
  elements.playerCountElement.textContent = String(playerCount);
}

export function updatePredictionState(elements, isEnabled) {
  elements.predictionStateElement.textContent = isEnabled ? "On" : "Off";
}

export function updateRollback(elements, rollbackText) {
  elements.rollbackValueElement.textContent = rollbackText;
}

export function updateRtt(elements, rttMs) {
  elements.rttValueElement.textContent = rttMs === null ? "-" : `${Math.round(rttMs)} ms`;
}
