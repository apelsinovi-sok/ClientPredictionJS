import path from "node:path";
import { fileURLToPath } from "node:url";
import { SNAPSHOT_RATE } from "../../../shared/game/index.js";

const currentFilePath = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFilePath);
const projectRoot = path.resolve(currentDirectory, "../../..");

export const serverConfig = {
  port: Number(process.env.PORT || 3000),
  projectRoot,
  publicRoot: path.join(projectRoot, "public"),
  clientRoot: path.join(projectRoot, "client"),
  sharedRoot: path.join(projectRoot, "shared"),
  snapshotRate: SNAPSHOT_RATE
};
