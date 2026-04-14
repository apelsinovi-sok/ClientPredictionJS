export function createDirectionalInputState() {
  return {
    up: false,
    down: false,
    left: false,
    right: false
  };
}

export function resetDirectionalInputState(inputState) {
  inputState.up = false;
  inputState.down = false;
  inputState.left = false;
  inputState.right = false;
}
