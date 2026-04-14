export function createSocketTransport({ getLatencyMs, onConnectionStateChange, onMessage, onDisconnect }) {
  let socket = null;

  return {
    connect,
    isOpen,
    send
  };

  function connect(url) {
    onConnectionStateChange("Connecting...");
    socket = new WebSocket(url);

    socket.addEventListener("open", () => {
      onConnectionStateChange("Online");
    });

    socket.addEventListener("close", () => {
      onConnectionStateChange("Offline");
      onDisconnect();
    });

    socket.addEventListener("message", (event) => {
      let parsedMessage;

      try {
        parsedMessage = JSON.parse(event.data);
      } catch (error) {
        return;
      }

      const latencyMs = getLatencyMs();

      if (latencyMs > 0) {
        window.setTimeout(() => onMessage(parsedMessage), latencyMs);
        return;
      }

      onMessage(parsedMessage);
    });
  }

  function isOpen() {
    return socket?.readyState === WebSocket.OPEN;
  }

  function send(payload) {
    if (!isOpen()) {
      return;
    }

    const encodedPayload = JSON.stringify(payload);
    const latencyMs = getLatencyMs();

    if (latencyMs > 0) {
      window.setTimeout(() => {
        if (isOpen()) {
          socket.send(encodedPayload);
        }
      }, latencyMs);
      return;
    }

    socket.send(encodedPayload);
  }
}
