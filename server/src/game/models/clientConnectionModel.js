export function createClientConnection(clientId, socket) {
  return {
    id: clientId,
    socket,
    buffer: Buffer.alloc(0)
  };
}
