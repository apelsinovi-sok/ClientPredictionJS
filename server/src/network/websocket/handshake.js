import crypto from "node:crypto";

const WEBSOCKET_GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";

export function acceptWebSocketUpgrade(request, socket) {
  if (request.headers.upgrade?.toLowerCase() !== "websocket") {
    return false;
  }

  const webSocketKey = request.headers["sec-websocket-key"];

  if (!webSocketKey) {
    return false;
  }

  const acceptKey = crypto.createHash("sha1").update(`${webSocketKey}${WEBSOCKET_GUID}`).digest("base64");

  socket.write(
    [
      "HTTP/1.1 101 Switching Protocols",
      "Upgrade: websocket",
      "Connection: Upgrade",
      `Sec-WebSocket-Accept: ${acceptKey}`,
      "\r\n"
    ].join("\r\n")
  );

  return true;
}
