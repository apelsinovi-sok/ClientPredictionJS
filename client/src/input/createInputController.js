import { normalizeMove } from "/shared/game/index.js";
import { resetDirectionalInputState } from "../models/directionalInputModel.js";

export function createInputController({ touchControlElements, keyboardState, touchState, activeTouchPointers }) {
  window.addEventListener("keydown", handleKeyChange(keyboardState, true));
  window.addEventListener("keyup", handleKeyChange(keyboardState, false));
  window.addEventListener("blur", reset);
  registerTouchControls();

  return {
    getMoveVector,
    reset
  };

  function getMoveVector() {
    const moveX = normalizeMove(
      ((keyboardState.right || touchState.right) ? 1 : 0) + ((keyboardState.left || touchState.left) ? -1 : 0)
    );
    const moveY = normalizeMove(
      ((keyboardState.down || touchState.down) ? 1 : 0) + ((keyboardState.up || touchState.up) ? -1 : 0)
    );

    return { moveX, moveY };
  }

  function reset() {
    resetDirectionalInputState(keyboardState);
    activeTouchPointers.clear();
    syncTouchState();
  }

  function registerTouchControls() {
    touchControlElements.forEach((element) => {
      element.addEventListener("contextmenu", preventDefault);
      element.addEventListener("pointerdown", handleTouchControlDown);
      element.addEventListener("pointerup", handleTouchControlRelease);
      element.addEventListener("pointercancel", handleTouchControlRelease);
      element.addEventListener("lostpointercapture", handleTouchControlRelease);
    });
  }

  function handleTouchControlDown(event) {
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }

    event.preventDefault();
    const direction = event.currentTarget.dataset.control;

    activeTouchPointers.set(event.pointerId, direction);
    event.currentTarget.setPointerCapture(event.pointerId);
    syncTouchState();
  }

  function handleTouchControlRelease(event) {
    if (!activeTouchPointers.has(event.pointerId)) {
      return;
    }

    activeTouchPointers.delete(event.pointerId);
    syncTouchState();
  }

  function syncTouchState() {
    resetDirectionalInputState(touchState);

    activeTouchPointers.forEach((direction) => {
      touchState[direction] = true;
    });

    touchControlElements.forEach((element) => {
      element.classList.toggle("is-active", Boolean(touchState[element.dataset.control]));
    });
  }
}

function handleKeyChange(keyboardState, isPressed) {
  return (event) => {
    if (event.code === "ArrowUp" || event.code === "KeyW") {
      keyboardState.up = isPressed;
      event.preventDefault();
    }

    if (event.code === "ArrowDown" || event.code === "KeyS") {
      keyboardState.down = isPressed;
      event.preventDefault();
    }

    if (event.code === "ArrowLeft" || event.code === "KeyA") {
      keyboardState.left = isPressed;
      event.preventDefault();
    }

    if (event.code === "ArrowRight" || event.code === "KeyD") {
      keyboardState.right = isPressed;
      event.preventDefault();
    }
  };
}

function preventDefault(event) {
  event.preventDefault();
}
