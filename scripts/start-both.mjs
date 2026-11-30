import { spawn } from "node:child_process";

console.log("\n=======================================================");
console.log("🚀 Starting BiteKeep Backend (4000) & Frontend (3000)...");
console.log("=======================================================\n");

const backend = spawn("node", ["backend/server.mjs"], {
  stdio: "inherit",
  shell: true,
});

const isWindows = process.platform === "win32";
const npmCmd = isWindows ? "npm.cmd" : "npm";

const frontend = spawn(npmCmd, ["run", "dev"], {
  stdio: "inherit",
  shell: true,
});

function cleanup() {
  console.log("\n🛑 Stopping BiteKeep services...");
  backend.kill();
  frontend.kill();
  process.exit(0);
}

process.on("SIGINT", cleanup);
process.on("SIGTERM", cleanup);
