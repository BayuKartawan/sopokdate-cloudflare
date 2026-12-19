import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const cloudflareDir = path.join(rootDir, "cloudflare");

const COLORS = {
  reset: "\x1b[0m",
  nuxt: "\x1b[32m",
  wrangler: "\x1b[36m",
  warn: "\x1b[33m",
};

function readEnvWorkerUrl() {
  if (process.env.NUXT_API_WORKER_URL) {
    return process.env.NUXT_API_WORKER_URL.trim();
  }

  const envPath = path.join(rootDir, ".env");
  if (!fs.existsSync(envPath)) {
    return "http://127.0.0.1:8787";
  }

  const content = fs.readFileSync(envPath, "utf-8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    if (key === "NUXT_API_WORKER_URL") {
      return line
        .slice(eqIndex + 1)
        .trim()
        .replace(/^['"]|['"]$/g, "");
    }
  }

  return "http://127.0.0.1:8787";
}

function parseLocalWorkerTarget(workerUrl) {
  try {
    const parsed = new URL(workerUrl);
    const isLocalHost =
      parsed.hostname === "127.0.0.1" ||
      parsed.hostname === "localhost" ||
      parsed.hostname === "0.0.0.0";

    if (!isLocalHost) {
      return { isLocal: false, url: workerUrl };
    }

    return {
      isLocal: true,
      host: parsed.hostname === "localhost" ? "127.0.0.1" : parsed.hostname,
      port: Number(parsed.port) || 8787,
      url: workerUrl,
    };
  } catch {
    return {
      isLocal: true,
      host: "127.0.0.1",
      port: 8787,
      url: "http://127.0.0.1:8787",
    };
  }
}

function isPortOpen(host, port) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host, port });
    socket.setTimeout(600);
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("timeout", () => {
      socket.destroy();
      resolve(false);
    });
    socket.once("error", () => {
      socket.destroy();
      resolve(false);
    });
  });
}

function pipePrefixed(stream, label, color, target) {
  let buffer = "";
  stream.on("data", (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      target.write(`${color}[${label}]${COLORS.reset} ${line}\n`);
    }
  });
  stream.on("end", () => {
    if (buffer.length > 0) {
      target.write(`${color}[${label}]${COLORS.reset} ${buffer}\n`);
      buffer = "";
    }
  });
}

function killProcessTree(child) {
  if (!child || child.killed || !child.pid) return;

  if (process.platform === "win32") {
    try {
      execFileSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], {
        stdio: "ignore",
      });
      return;
    } catch {
      // Fallback ke child.kill jika taskkill gagal
    }
  }

  try {
    child.kill("SIGTERM");
  } catch {}
}

const children = [];
let isShuttingDown = false;

function shutdown(exitCode = 0) {
  if (isShuttingDown) return;
  isShuttingDown = true;

  for (const child of children) {
    killProcessTree(child);
  }

  process.exit(exitCode);
}

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));

function spawnProcess(label, color, command, args, cwd) {
  const existingNodeOptions = process.env.NODE_OPTIONS || "";
  const nodeOptions = existingNodeOptions.includes("--max-old-space-size")
    ? existingNodeOptions
    : [existingNodeOptions, "--max-old-space-size=4096"].filter(Boolean).join(" ");

  const child = spawn(command, args, {
    cwd,
    env: {
      ...process.env,
      NODE_OPTIONS: nodeOptions,
    },
    stdio: ["ignore", "pipe", "pipe"],
  });

  pipePrefixed(child.stdout, label, color, process.stdout);
  pipePrefixed(child.stderr, label, color, process.stderr);

  child.on("exit", (code, signal) => {
    if (isShuttingDown) return;
    if (code && code !== 0) {
      process.stderr.write(
        `${COLORS.warn}[${label}] berhenti dengan kode ${code}${signal ? ` (${signal})` : ""}${COLORS.reset}\n`,
      );
      shutdown(code);
    } else if (label === "nuxt") {
      shutdown(0);
    }
  });

  children.push(child);
  return child;
}

async function main() {
  const workerUrl = readEnvWorkerUrl();
  const target = parseLocalWorkerTarget(workerUrl);

  if (target.isLocal) {
    const alreadyRunning = await isPortOpen(target.host, target.port);
    if (alreadyRunning) {
      process.stdout.write(
        `${COLORS.wrangler}[wrangler]${COLORS.reset} Backend lokal sudah aktif di ${target.host}:${target.port}, memakai instance yang berjalan.\n`,
      );
    } else {
      const wranglerBin = path.join(
        cloudflareDir,
        "node_modules",
        "wrangler",
        "bin",
        "wrangler.js",
      );

      if (fs.existsSync(wranglerBin)) {
        spawnProcess(
          "wrangler",
          COLORS.wrangler,
          process.execPath,
          [wranglerBin, "dev", "--ip", target.host, "--port", String(target.port)],
          cloudflareDir,
        );
      } else {
        const npxCmd = process.platform === "win32" ? "npx.cmd" : "npx";
        spawnProcess(
          "wrangler",
          COLORS.wrangler,
          npxCmd,
          ["wrangler", "dev", "--ip", target.host, "--port", String(target.port)],
          cloudflareDir,
        );
      }
    }
  } else {
    process.stdout.write(
      `${COLORS.warn}[dev]${COLORS.reset} NUXT_API_WORKER_URL mengarah ke remote (${target.url}); wrangler lokal dilewati.\n`,
    );
  }

  const nuxtBin = path.join(rootDir, "node_modules", "nuxt", "bin", "nuxt.mjs");
  const extraNuxtArgs = process.argv.slice(2);

  if (fs.existsSync(nuxtBin)) {
    spawnProcess(
      "nuxt",
      COLORS.nuxt,
      process.execPath,
      [nuxtBin, "dev", ...extraNuxtArgs],
      rootDir,
    );
  } else {
    const npxCmd = process.platform === "win32" ? "npx.cmd" : "npx";
    spawnProcess(
      "nuxt",
      COLORS.nuxt,
      npxCmd,
      ["nuxt", "dev", ...extraNuxtArgs],
      rootDir,
    );
  }
}

main().catch((err) => {
  console.error("Gagal menjalankan server dev:", err);
  shutdown(1);
});
