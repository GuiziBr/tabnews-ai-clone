import { describe, expect, inject, it } from "vitest";

const baseUrl = inject("baseUrl");

describe("pages", () => {
  it("returns 200 for the home page", async () => {
    const res = await fetch(`${baseUrl}/`);
    expect(res.status).toBe(200);
  });

  it("returns 404 for a URL that does not exist", async () => {
    const res = await fetch(`${baseUrl}/this-page-does-not-exist`);
    expect(res.status).toBe(404);
  });
});
