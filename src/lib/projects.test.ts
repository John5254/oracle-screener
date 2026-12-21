import { describe, expect, it } from "vitest";

import { getProjectById } from "./projects";

describe("Project references for evidence", () => {
  it("resolves an existing project ID to its directory record", () => {
    expect(getProjectById("uniswap")).toMatchObject({
      id: "uniswap",
      name: "Uniswap",
    });
  });

  it("rejects missing, empty and unknown project references", () => {
    expect(getProjectById(undefined)).toBeUndefined();
    expect(getProjectById("")).toBeUndefined();
    expect(getProjectById("not-a-project")).toBeUndefined();
  });
});
