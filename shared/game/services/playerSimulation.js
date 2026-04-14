import {
  MAX_INPUT_DT,
  PLAYER_SPEED,
  WORLD_HEIGHT,
  WORLD_PADDING,
  WORLD_WIDTH
} from "../constants.js";
import { clamp, normalizeMove } from "../utils/math.js";

export function clampPlayerX(value) {
  return clamp(value, WORLD_PADDING, WORLD_WIDTH - WORLD_PADDING);
}

export function clampPlayerY(value) {
  return clamp(value, WORLD_PADDING, WORLD_HEIGHT - WORLD_PADDING);
}

export function movementAngle(moveX, moveY, fallbackAngle = 0) {
  const safeMoveX = normalizeMove(moveX);
  const safeMoveY = normalizeMove(moveY);

  if (safeMoveX === 0 && safeMoveY === 0) {
    return fallbackAngle;
  }

  return Math.atan2(safeMoveY, safeMoveX);
}

export function simulatePlayerState(player, moveX, moveY, dt) {
  const safeMoveX = normalizeMove(moveX);
  const safeMoveY = normalizeMove(moveY);
  const safeDt = clamp(Number.isFinite(dt) ? dt : 0, 0, MAX_INPUT_DT);
  const length = Math.hypot(safeMoveX, safeMoveY);
  const directionX = length === 0 ? 0 : safeMoveX / length;
  const directionY = length === 0 ? 0 : safeMoveY / length;

  return {
    x: clampPlayerX(player.x + directionX * PLAYER_SPEED * safeDt),
    y: clampPlayerY(player.y + directionY * PLAYER_SPEED * safeDt),
    angle: movementAngle(safeMoveX, safeMoveY, player.angle ?? 0)
  };
}
