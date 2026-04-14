export function consumeWebSocketBuffer(buffer, handlers) {
  let offset = 0;

  while (offset + 2 <= buffer.length) {
    const firstByte = buffer[offset];
    const secondByte = buffer[offset + 1];
    const opcode = firstByte & 0x0f;
    const isMasked = (secondByte & 0x80) !== 0;
    let payloadLength = secondByte & 0x7f;
    let headerLength = 2;

    if (payloadLength === 126) {
      if (offset + 4 > buffer.length) {
        break;
      }

      payloadLength = buffer.readUInt16BE(offset + 2);
      headerLength = 4;
    } else if (payloadLength === 127) {
      if (offset + 10 > buffer.length) {
        break;
      }

      const highBits = buffer.readUInt32BE(offset + 2);
      const lowBits = buffer.readUInt32BE(offset + 6);
      payloadLength = highBits * 2 ** 32 + lowBits;
      headerLength = 10;
    }

    const maskLength = isMasked ? 4 : 0;
    const frameLength = headerLength + maskLength + payloadLength;

    if (offset + frameLength > buffer.length) {
      break;
    }

    const maskStart = offset + headerLength;
    const payloadStart = maskStart + maskLength;
    let payload = buffer.slice(payloadStart, payloadStart + payloadLength);

    if (isMasked) {
      const mask = buffer.slice(maskStart, maskStart + 4);
      const decodedPayload = Buffer.alloc(payloadLength);

      for (let index = 0; index < payloadLength; index += 1) {
        decodedPayload[index] = payload[index] ^ mask[index % 4];
      }

      payload = decodedPayload;
    }

    offset += frameLength;

    if (opcode === 0x8) {
      handlers.onClose?.();
      return Buffer.alloc(0);
    }

    if (opcode === 0x9) {
      handlers.onPing?.(payload);
      continue;
    }

    if (opcode !== 0x1) {
      continue;
    }

    handlers.onText?.(payload.toString("utf8"));
  }

  return buffer.slice(offset);
}

export function sendJsonFrame(socket, payload) {
  sendTextFrame(socket, JSON.stringify(payload));
}

export function sendPongFrame(socket, payload) {
  sendFrame(socket, payload, 0x0a);
}

function sendTextFrame(socket, payload) {
  sendFrame(socket, Buffer.from(payload), 0x1);
}

function sendFrame(socket, payload, opcode) {
  const payloadBuffer = Buffer.isBuffer(payload) ? payload : Buffer.from(payload);
  const payloadLength = payloadBuffer.length;
  let header;

  if (payloadLength < 126) {
    header = Buffer.from([0x80 | opcode, payloadLength]);
  } else if (payloadLength < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x80 | opcode;
    header[1] = 126;
    header.writeUInt16BE(payloadLength, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x80 | opcode;
    header[1] = 127;
    header.writeUInt32BE(0, 2);
    header.writeUInt32BE(payloadLength, 6);
  }

  socket.write(Buffer.concat([header, payloadBuffer]));
}
