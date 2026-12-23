import { spawn, execFileSync } from "node:child_process";

const mode = process.argv[2] === "start" ? "start" : "dev";
const isWin = process.platform === "win32";

function spawnWorkspace(name) {
  return spawn("npm", ["--prefix", name, "run", mode], {
    stdio: "inherit",
    shell: isWin,
    detached: !isWin,
  });
}

function killTree(child) {
  if (!child || child.exitCode !== null || child.pid === undefined) return;
  try {
    if (isWin) {
      execFileSync("taskkill", ["/pid", String(child.pid), "/t", "/f"], {
        stdio: "ignore",
      });
    } else {
      process.kill(-child.pid, "SIGTERM");
    }
  } catch {
    // Ignore processes that already exited
  }
}

const backend = spawnWorkspace("backend");
const frontend = spawnWorkspace("frontend");

let shuttingDown = false;
function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  killTree(backend);
  killTree(frontend);
  process.exit(exitCode);
}

backend.on("exit", (code) => {
  if (!shuttingDown) {
    console.error(
      `[monorepo] Backend exited (code ${code ?? "unknown"}). Stopping frontend.`
    );
    shutdown(code ?? 1);
  }
});

frontend.on("exit", (code) => {
  if (!shuttingDown) {
    console.error(
      `[monorepo] Frontend exited (code ${code ?? "unknown"}). Stopping backend.`
    );
    shutdown(code ?? 1);
  }
});

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));
process.on("SIGHUP", () => shutdown(0));
process.on("exit", () => {
  killTree(backend);
  killTree(frontend);
});
