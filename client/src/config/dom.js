export function getDomElements() {
  const canvas = document.getElementById("game");
  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Canvas 2D context is unavailable.");
  }

  return {
    canvas,
    context,
    connectionStateElement: document.getElementById("connectionState"),
    playerCountElement: document.getElementById("playerCount"),
    rttValueElement: document.getElementById("rttValue"),
    rollbackValueElement: document.getElementById("rollbackValue"),
    latencyRangeElement: document.getElementById("latencyRange"),
    latencyValueElement: document.getElementById("latencyValue"),
    predictionToggleElement: document.getElementById("predictionToggle"),
    predictionStateElement: document.getElementById("predictionState"),
    interpolationToggleElement: document.getElementById("interpolationToggle"),
    interpolationStateElement: document.getElementById("interpolationState"),
    touchControlElements: [...document.querySelectorAll("[data-control]")]
  };
}
