import http from "node:http";
import { createAuthoritativeGameServer } from "./game/services/createAuthoritativeGameServer.js";
import { createStaticRequestHandler } from "./http/createStaticRequestHandler.js";
import { serverConfig } from "./config/serverConfig.js";

const staticRequestHandler = createStaticRequestHandler({
  publicRoot: serverConfig.publicRoot,
  clientRoot: serverConfig.clientRoot,
  sharedRoot: serverConfig.sharedRoot
});
const gameServer = createAuthoritativeGameServer({
  snapshotRate: serverConfig.snapshotRate
});
const server = http.createServer(staticRequestHandler);

server.on("upgrade", gameServer.handleUpgrade);
gameServer.start();

server.listen(serverConfig.port, () => {
  console.log(`Arrow Arena server is running on http://localhost:${serverConfig.port}`);
});

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

function shutdown() {
  gameServer.stop();
  server.close(() => {
    process.exit(0);
  });
}
