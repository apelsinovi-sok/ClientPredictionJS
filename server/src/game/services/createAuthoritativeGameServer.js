import crypto from "node:crypto";
import { WORLD_HEIGHT, WORLD_WIDTH, normalizeMove, simulatePlayerState } from "../../../../shared/game/index.js";
import { createClientConnection } from "../models/clientConnectionModel.js";
import { createPlayer } from "../models/playerModel.js";
import {
  createPongMessage,
  createSnapshotMessage,
  createWelcomeMessage
} from "../serializers/messageSerializers.js";
import { consumeWebSocketBuffer, sendJsonFrame, sendPongFrame } from "../../network/websocket/frameCodec.js";
import { acceptWebSocketUpgrade } from "../../network/websocket/handshake.js";

export function createAuthoritativeGameServer({ snapshotRate }) {
  const clients = new Map();
  const players = new Map();
  const world = { width: WORLD_WIDTH, height: WORLD_HEIGHT };
  let nextPlayerIndex = 0;
  let snapshotTimer = null;

  return {
    handleUpgrade,
    start,
    stop
  };

  function handleUpgrade(request, socket) {
    if (!acceptWebSocketUpgrade(request, socket)) {
      socket.destroy();
      return;
    }

    const playerId = crypto.randomUUID();
    const client = createClientConnection(playerId, socket);
    const player = createPlayer(nextPlayerIndex, playerId);

    nextPlayerIndex += 1;
    clients.set(playerId, client);
    players.set(playerId, player);

    sendJsonFrame(socket, createWelcomeMessage(playerId, world));
    broadcastSnapshot();
    bindClientSocket(client);
  }

  function start() {
    if (snapshotTimer !== null) {
      return;
    }

    snapshotTimer = setInterval(() => {
      broadcastSnapshot();
    }, Math.round(1000 / snapshotRate));
  }

  function stop() {
    if (snapshotTimer !== null) {
      clearInterval(snapshotTimer);
      snapshotTimer = null;
    }
  }

  function bindClientSocket(client) {
    client.socket.on("data", (chunk) => {
      client.buffer = Buffer.concat([client.buffer, chunk]);
      client.buffer = consumeWebSocketBuffer(client.buffer, {
        onClose: () => disconnectClient(client.id),
        onPing: (payload) => sendPongFrame(client.socket, payload),
        onText: (text) => handleClientMessage(client.id, text)
      });
    });

    client.socket.on("close", () => disconnectClient(client.id));
    client.socket.on("end", () => disconnectClient(client.id));
    client.socket.on("error", () => disconnectClient(client.id));
  }

  function handleClientMessage(clientId, rawMessage) {
    let message;

    try {
      message = JSON.parse(rawMessage);
    } catch (error) {
      return;
    }

    const player = players.get(clientId);
    const client = clients.get(clientId);

    if (!player || !client || typeof message !== "object" || message === null) {
      return;
    }

    if (message.type === "input") {
      applyPlayerInput(player, message);
      return;
    }

    if (message.type === "ping") {
      sendJsonFrame(client.socket, createPongMessage(Number(message.echoedAt) || Date.now()));
    }
  }

  function applyPlayerInput(player, message) {
    const sequence = Number(message.seq);
    const dt = Number(message.dt);
    const moveX = normalizeMove(Number(message.moveX));
    const moveY = normalizeMove(Number(message.moveY));

    if (!Number.isInteger(sequence) || sequence <= player.lastProcessedInput) {
      return;
    }

    Object.assign(player, simulatePlayerState(player, moveX, moveY, dt));
    player.lastProcessedInput = sequence;
  }

  function disconnectClient(clientId) {
    const client = clients.get(clientId);

    if (client) {
      client.socket.removeAllListeners();

      if (!client.socket.destroyed) {
        client.socket.destroy();
      }
    }

    clients.delete(clientId);

    if (players.delete(clientId)) {
      broadcastSnapshot();
    }
  }

  function broadcastSnapshot() {
    if (clients.size === 0) {
      return;
    }

    const snapshot = createSnapshotMessage([...players.values()]);
    clients.forEach((client) => {
      sendJsonFrame(client.socket, snapshot);
    });
  }
}
