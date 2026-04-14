import { PLAYER_SIZE, WORLD_HEIGHT, WORLD_WIDTH } from "/shared/game/index.js";

export function createGameRenderer({ canvas, context }) {
  return {
    render
  };

  function render(state, now) {
    context.clearRect(0, 0, canvas.width, canvas.height);
    drawArena();
    drawRemotePlayers(state);

    if (state.authoritativePlayer && state.settings.predictionEnabled) {
      drawArrow(
        state.authoritativePlayer.x,
        state.authoritativePlayer.y,
        state.authoritativePlayer.color,
        0.26,
        true,
        state.authoritativePlayer.name,
        state.authoritativePlayer.angle
      );
    }

    if (state.predictedPlayer) {
      drawArrow(
        state.predictedPlayer.x,
        state.predictedPlayer.y,
        state.predictedPlayer.color,
        1,
        false,
        `${state.predictedPlayer.name} (you)`,
        state.predictedPlayer.angle
      );
    }

    drawHud(state, now);
  }

  function drawArena() {
    context.save();
    context.fillStyle = "rgba(11, 23, 35, 0.88)";
    context.fillRect(0, 0, canvas.width, canvas.height);

    for (let x = 0; x <= WORLD_WIDTH; x += 96) {
      context.strokeStyle = "rgba(112, 187, 224, 0.14)";
      context.lineWidth = x % 192 === 0 ? 2 : 1;
      context.beginPath();
      context.moveTo(x, 0);
      context.lineTo(x, WORLD_HEIGHT);
      context.stroke();
    }

    for (let y = 0; y <= WORLD_HEIGHT; y += 54) {
      context.strokeStyle = "rgba(255, 255, 255, 0.05)";
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(WORLD_WIDTH, y);
      context.stroke();
    }

    context.restore();
  }

  function drawRemotePlayers(state) {
    state.remotePlayers.forEach((player) => {
      drawArrow(player.renderX, player.renderY, player.color, 0.92, false, player.name, player.renderAngle);
    });
  }

  function drawArrow(x, y, color, alpha, isGhost, label, angle) {
    context.save();
    context.translate(x, y);
    context.rotate(angle);
    context.globalAlpha = alpha;

    if (isGhost) {
      context.strokeStyle = color;
      context.lineWidth = 3;
      context.beginPath();
      context.moveTo(-PLAYER_SIZE, -PLAYER_SIZE * 0.8);
      context.lineTo(PLAYER_SIZE, 0);
      context.lineTo(-PLAYER_SIZE, PLAYER_SIZE * 0.8);
      context.closePath();
      context.stroke();
    } else {
      context.shadowColor = color;
      context.shadowBlur = 18;
      context.fillStyle = color;
      context.beginPath();
      context.moveTo(-PLAYER_SIZE, -PLAYER_SIZE * 0.8);
      context.lineTo(PLAYER_SIZE, 0);
      context.lineTo(-PLAYER_SIZE, PLAYER_SIZE * 0.8);
      context.closePath();
      context.fill();
    }

    context.shadowBlur = 0;
    context.rotate(-angle);
    context.fillStyle = "rgba(236, 246, 255, 0.95)";
    context.font = "15px Trebuchet MS";
    context.textAlign = "center";
    context.fillText(label, 0, -PLAYER_SIZE - 12);
    context.restore();
  }

  function drawHud(state, now) {
    const pulse = 0.5 + Math.sin(now / 300) * 0.08;

    context.save();
    context.fillStyle = `rgba(255, 209, 102, ${pulse})`;
    context.fillRect(22, 18, 12, 12);
    context.fillStyle = "rgba(236, 246, 255, 0.9)";
    context.font = "16px Trebuchet MS";
    context.textAlign = "left";
    context.fillText(state.settings.predictionEnabled ? "Prediction active" : "Prediction disabled", 46, 29);
    context.fillStyle = "rgba(142, 178, 200, 0.9)";
    context.fillText(`Pending inputs: ${state.pendingInputs.length}`, 22, 52);
    context.fillText(
      `Remote interpolation: ${state.settings.remoteInterpolationEnabled ? "On" : "Off"}`,
      22,
      75
    );
    context.restore();
  }
}
