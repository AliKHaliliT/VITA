// Holds the demo record to what the template says of it. This is the one suite
// about this record and no other, so the deploy leaves it out, and whoever
// replaces the demo with a record of their own deletes it with the demo.

import { describe, expect, it } from "vitest";
import { buildShelves, loadInitialData, loadSettings, orderingFor, type ContentType, type MediaItem } from "@/entities/record";
import { SEED_SITE } from "@/entities/site/identity";
import { SEED_PALETTE, TOKEN_GUIDE, getPreset } from "@/entities/site/palette";

const COLLECTIONS: ContentType[] = [
  "projects", "posts", "books", "media", "trips", "countries", "courses", "blog", "updates", "experience",
  "education", "awards", "publications", "speaking", "volunteering", "certificates", "references", "interests",
  "organizations",
];

describe("the demo record", () => {
  it.each(COLLECTIONS)("shows at least one entry of %s", (type) => {
    expect(loadInitialData(type).length).toBeGreaterThan(0);
  });

  it("shows a garden note of the living-list kind", () => {
    const note = loadInitialData("posts").find((post) => post.slug === "reading-log");
    expect(note).toMatchObject({ type: "posts", postType: "List" });
  });

  it("names its owner, their role, and every field the site's identity needs", () => {
    expect(loadSettings().name).toMatch(/\S/);
    expect(loadSettings().role).toMatch(/\S/);
    for (const key of ["name", "title", "description", "author"] as const) expect(SEED_SITE[key], key).toMatch(/\S/);
  });

  it("wears one of the presets as it is, every token a six-digit color", () => {
    const preset = getPreset(SEED_PALETTE.basedOn);
    expect(SEED_PALETTE).toEqual({ basedOn: preset?.id, light: preset?.light, dark: preset?.dark });
    for (const { key } of TOKEN_GUIDE) expect(SEED_PALETTE.light[key], key).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it("orders its shelf of games by the alphabet, behind any pins, and leaves the books at their default", () => {
    expect(orderingFor("media/game")).toBe("alphabetical");
    expect(orderingFor("books")).toBeUndefined();
    const game = (slug: string, more: Partial<MediaItem>): MediaItem =>
      ({ id: slug, slug, type: "media", title: slug, medium: "game", ...more });
    const [shelf] = buildShelves([], [game("zeppelin", { date: "2026-01" }), game("anvil", { date: "2020-01" }), game("keep", { pin: 1 })]);
    expect(shelf.items.map((i) => i.slug)).toEqual(["keep", "anvil", "zeppelin"]);
  });
});
