import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { fileURLToPath } from "node:url";
import type { TestProject } from "vitest/node";

const require = createRequire(import.meta.url);
const nextBin = require.resolve("next/dist/bin/next");

const STARTUP_TIMEOUT_MS = 60_000;

let server: ChildProcess | undefined;

function getFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const probe = createServer();
    probe.once("error", reject);
    probe.listen(0, () => {
      const { port } = probe.address() as { port: number };
      probe.close(() => resolve(port));
    });
  });
}

async function waitForServer(url: string): Promise<void> {
  const deadline = Date.now() + STARTUP_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (server?.exitCode !== null && server?.exitCode !== undefined) {
      throw new Error(`next start exited early (code ${server.exitCode})`);
    }
    try {
      await fetch(url);
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 250));
    }
  }
  throw new Error(
    `Server did not respond at ${url} within ${STARTUP_TIMEOUT_MS}ms`,
  );
}

function killServer(signal: NodeJS.Signals = "SIGTERM"): void {
  if (server?.pid && server.exitCode === null) {
    try {
      // Negative pid targets the whole process group (server was detached).
      process.kill(-server.pid, signal);
    } catch {
      // already gone
    }
  }
}

function loadDevelopmentEnv(): string {
  // `next start` runs with NODE_ENV=production and ignores .env.development,
  // so load it here. Variables already set (e.g. in CI) are not overridden.
  const envFile = fileURLToPath(
    new URL("../.env.development", import.meta.url),
  );
  if (existsSync(envFile)) process.loadEnvFile(envFile);

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error(
      "DATABASE_URL is not set. Create .env.development (see .env.example) and run `npm run db:up`.",
    );
  }
  return databaseUrl;
}

export async function setup(project: TestProject) {
  const databaseUrl = loadDevelopmentEnv();
  const env = { ...process.env, NEXT_TELEMETRY_DISABLED: "1" };

  console.log("[e2e] building Next.js app...");
  const build = spawnSync(process.execPath, [nextBin, "build"], {
    env,
    stdio: "inherit",
  });
  if (build.status !== 0) {
    throw new Error(`next build failed (exit ${build.status})`);
  }

  const port = await getFreePort();
  const baseUrl = `http://localhost:${port}`;

  console.log(`[e2e] starting server on ${baseUrl}`);
  server = spawn(process.execPath, [nextBin, "start", "-p", String(port)], {
    env,
    stdio: "inherit",
    detached: true,
  });

  // Make sure the server never outlives this process (e.g. Ctrl+C).
  process.once("exit", () => killServer("SIGKILL"));

  try {
    await waitForServer(baseUrl);
  } catch (error) {
    killServer();
    throw error;
  }

  project.provide("baseUrl", baseUrl);
  project.provide("databaseUrl", databaseUrl);
}

export async function teardown() {
  if (!server?.pid || server.exitCode !== null) return;

  console.log("[e2e] shutting down server");
  const exited = new Promise<void>((resolve) =>
    server!.once("exit", () => resolve()),
  );
  killServer("SIGTERM");

  const timedOut = await Promise.race([
    exited.then(() => false),
    new Promise<boolean>((r) => setTimeout(() => r(true), 10_000)),
  ]);
  if (timedOut) killServer("SIGKILL");
  server = undefined;
}

declare module "vitest" {
  export interface ProvidedContext {
    baseUrl: string;
    databaseUrl: string;
  }
}
