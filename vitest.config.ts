import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    globalSetup: ["./tests/global-setup.ts"],
    // `next build` runs inside globalSetup, which is bounded by hookTimeout.
    hookTimeout: 300_000,
    testTimeout: 30_000,
  },
});
