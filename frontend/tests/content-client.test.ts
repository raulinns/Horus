import { afterEach, expect, it, vi } from "vitest";
import { loadNote } from "../src/content-client";

afterEach(() => vi.unstubAllGlobals());
const entry = (file: string) => ({ id: file, folderId: "", path: "", title: "", tags: [], type: "", file });

it("asks the server again when the browser may hold a cached 404", async () => {
  const caches: (RequestCache | undefined)[] = [];
  vi.stubGlobal("fetch", async (_url: string, options?: RequestInit) => { caches.push(options?.cache); return options?.cache === "reload" ? Response.json({ id: "a" }) : new Response("", { status: 404 }); });
  expect(await loadNote(entry("a.json"))).toEqual({ id: "a" });
  expect(caches).toEqual([undefined, "reload"]);
});

it("reports a file that is really missing", async () => {
  vi.stubGlobal("fetch", async () => new Response("", { status: 404 }));
  await expect(loadNote(entry("b.json"))).rejects.toThrow("HTTP 404");
});
