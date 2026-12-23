import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync, spawn } from "node:child_process";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, "..");

dotenv.config({ path: path.join(backendRoot, ".env") });

const port = Number(process.env.PORT || 5000);
const isWin = process.platform === "win32";

function sleepSync(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

function isRepoBackendCommand(cmdLine) {
  if (!cmdLine) return false;
  const normalized = cmdLine.replace(/\\/g, "/").toLowerCase();
  const rootNorm = backendRoot.replace(/\\/g, "/").toLowerCase();
  return normalized.includes(rootNorm);
}

function getPortOwners(targetPort) {
  if (isWin) {
    const psScript = [
      `$conns = Get-NetTCPConnection -LocalPort ${targetPort} -ErrorAction SilentlyContinue | Where-Object { $_.OwningProcess -gt 0 -and $_.State -ne 'TimeWait' };`,
      `$pids = $conns | Select-Object -ExpandProperty OwningProcess -Unique;`,
      `if (-not $pids) { return };`,
      `$procs = Get-CimInstance Win32_Process | Where-Object { @($pids) -contains [int]$_.ProcessId } | Select-Object ProcessId, ParentProcessId, Name, CommandLine;`,
      `$procs | ConvertTo-Json -Compress`,
    ].join(" ");
    try {
      const raw = execFileSync(
        "powershell",
        ["-NoProfile", "-Command", psScript],
        { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }
      ).trim();
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [parsed];
    } catch {
      return [];
    }
  }

  try {
    const rawPids = execFileSync(
      "lsof",
      [`-tiTCP:${targetPort}`, "-sTCP:LISTEN"],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }
    ).trim();
    if (!rawPids) return [];
    const pids = rawPids
      .split(/\s+/)
      .map((v) => Number(v))
      .filter((n) => Number.isInteger(n) && n > 0);
    return pids.map((pid) => {
      let cmd = "";
      try {
        cmd = execFileSync("ps", ["-p", String(pid), "-o", "args="], {
          encoding: "utf8",
          stdio: ["ignore", "pipe", "ignore"],
        }).trim();
      } catch {
        // Ignore transient process exit
      }
      return { ProcessId: pid, ParentProcessId: 0, Name: "node", CommandLine: cmd };
    });
  } catch {
    return [];
  }
}

function killPidTree(pid) {
  if (!pid || pid === process.pid) return;
  try {
    if (isWin) {
      execFileSync("taskkill", ["/pid", String(pid), "/t", "/f"], {
        stdio: "ignore",
      });
    } else {
      process.kill(pid, "SIGTERM");
    }
  } catch {
    // Ignore processes that already exited
  }
}

function cleanupStaleBackendOnPort(targetPort) {
  if (!Number.isInteger(targetPort) || targetPort <= 0) return;

  const owners = getPortOwners(targetPort);
  if (owners.length === 0) return;

  for (const owner of owners) {
    const pid = Number(owner.ProcessId);
    const cmdLine = String(owner.CommandLine || "");
    if (!isRepoBackendCommand(cmdLine)) {
      console.error(
        `[ERROR] Port ${targetPort} is already in use by another application (PID ${pid}: ${owner.Name || "unknown"}).\n` +
          `Stop that application or update PORT in backend/.env and BACKEND_URL in frontend/.env.local.`
      );
      process.exit(1);
    }

    console.log(
      `[dev] Cleaning up orphaned backend process on port ${targetPort} (PID ${pid})...`
    );
    killPidTree(pid);
    if (owner.ParentProcessId && owner.ParentProcessId > 0) {
      // Check if parent is also a tsx/nodemon wrapper for this backend
      try {
        if (isWin) {
          const parentCmd = execFileSync(
            "powershell",
            [
              "-NoProfile",
              "-Command",
              `(Get-CimInstance Win32_Process -Filter "ProcessId=${Number(owner.ParentProcessId)}" -ErrorAction SilentlyContinue).CommandLine`,
            ],
            { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }
          ).trim();
          if (isRepoBackendCommand(parentCmd)) {
            killPidTree(Number(owner.ParentProcessId));
          }
        }
      } catch {
        // Ignore parent inspection failures
      }
    }
  }

  for (let i = 0; i < 10; i++) {
    if (getPortOwners(targetPort).length === 0) return;
    sleepSync(200);
  }
}

function killChildTree(child) {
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
    // Ignore already exited processes
  }
}

cleanupStaleBackendOnPort(port);

const nodemonBin = path.join(
  backendRoot,
  "node_modules",
  "nodemon",
  "bin",
  "nodemon.js"
);

const child = spawn(process.execPath, [nodemonBin, ...process.argv.slice(2)], {
  cwd: backendRoot,
  stdio: "inherit",
  detached: !isWin,
});

let shuttingDown = false;
function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  killChildTree(child);
  process.exit(code);
}

child.on("exit", (code) => {
  if (!shuttingDown) {
    process.exit(code ?? 0);
  }
});

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));
process.on("SIGHUP", () => shutdown(0));
process.on("exit", () => killChildTree(child));
