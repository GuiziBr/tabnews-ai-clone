import { it, inject } from "vitest";

// DELIBERATE LINT ERROR (CI demo): this test never asserts anything.
it("calls the status route without asserting", async () => {
  await fetch(`${inject("baseUrl")}/api/v1/status`);
});
