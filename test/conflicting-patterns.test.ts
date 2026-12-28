/**
 * When several patterns match the same element, the decoder must report the
 * best ranked one. Expected values are the ones NHTSA vPIC returns.
 */

import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { NodeDatabaseAdapterFactory } from "../lib/db/node-adapter";
import { DatabaseAdapter } from "../lib/db/adapter";
import { VINDecoder } from "../lib/decode";
import { join } from "path";

describe("Conflicting patterns for one element", () => {
  let adapter: DatabaseAdapter;
  let decoder: VINDecoder;

  beforeAll(async () => {
    const dbPath = join(__dirname, "..", "db", "vpic.lite.db");
    adapter = await new NodeDatabaseAdapterFactory().createAdapter(dbPath);
    decoder = new VINDecoder(adapter);
  });

  afterAll(async () => {
    await adapter.close();
  });

  it("reports the specific GVWR and drive type of a 2021 Nissan Rogue", async () => {
    // "AT3*[ABCD]" (Class 1C) and "****[DCFE]" (Class 2F) both match
    const { components } = await decoder.decode("JN8AT3DD7MW100002");

    expect(components.vehicle?.model).toBe("Rogue");
    expect(components.vehicle?.gvwr).toMatch(/^Class 1C/);
    expect(components.vehicle?.driveType).toBe("4WD/4-Wheel Drive/4x4");
  });

  it("reports the best ranked engine model of a 2023 Ford Explorer", async () => {
    const { components } = await decoder.decode("1FMSK7DH6PGA00013");

    expect(components.vehicle?.model).toBe("Explorer");
    expect(components.engine?.model).toBe("Ti-VCT");
  });
});
