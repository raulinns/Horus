import { expect, test } from "vitest";
import contract from "../../shared/link-contract.json";
import { headingSlug, linkKey } from "../src/content-client";

test("heading slugs match the Go build contract", () => {
  for (const { heading, slug } of contract) expect(headingSlug(heading)).toBe(slug);
});
test("link names compare by base name without .md", () => {
  expect(linkKey("Folder/Beta.md")).toBe("beta");
  expect(linkKey("beta")).toBe("beta");
});
