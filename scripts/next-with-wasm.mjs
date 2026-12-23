import { spawn } from "node:child_process";
import { resolve } from "node:path";

const command = process.argv[2] ?? "dev";
const commandArgs = process.argv.slice(3);
const nextBin = resolve(process.cwd(), "node_modules/next/dist/bin/next");
const wasmDir = resolve(process.cwd(), "node_modules/@next/swc-wasm-nodejs");

const child = spawn(process.execPath, [nextBin, command, ...commandArgs], {
  env: {
    ...process.env,
    NEXT_TEST_WASM_DIR: wasmDir,
  },
  stdio: "inherit",
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
  } else {
    process.exit(code ?? 1);
  }
});
