import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { CATEGORY_EN, TOPIC_EN } from "@aihot/industry/english";
import { CATEGORIES, CATEGORY_TAGS, ENTITIES, ITEM_TYPES } from "@aihot/industry/taxonomy";
import { SITE } from "@aihot/site";

const topics = JSON.parse(readFileSync(new URL("../industry/topics.json", import.meta.url), "utf8")) as {
  groups: Array<{ key: string }>;
  topics: Array<{ slug: string; entityId?: string; tags?: string[] }>;
};
const sources = JSON.parse(readFileSync(new URL("../industry/sources.json", import.meta.url), "utf8")) as {
  sources: Array<{ id: string; kind: string; config: { feedUrl?: string }; site_fulltext: boolean; syndicate_fulltext: boolean }>;
};

test("SecPulse exposes stable cybersecurity identities", () => {
  assert.equal(SITE.name, "SecPulse");
  assert.equal(SITE.mcpPrefix, "secpulse");
  assert.deepEqual(CATEGORIES.map((category) => category.key), [
    "vulnerabilities", "active-threats", "threat-intelligence", "application-cloud", "iot-ot-firmware", "papers", "research-tools", "incidents-policy",
  ]);
  assert.ok(ITEM_TYPES.includes("active_exploitation"));
  assert.ok(CATEGORY_TAGS.includes("漏洞披露") && CATEGORY_TAGS.includes("在野利用"));
  for (const category of CATEGORIES) assert.ok(CATEGORY_EN[category.key]?.label);
});

test("every security entity and topic has a reader-facing topic", () => {
  assert.deepEqual(topics.groups.map((group) => group.key), ["company", "field", "genre"]);
  const entityIds = new Set(topics.topics.map((topic) => topic.entityId).filter(Boolean));
  for (const id of Object.keys(ENTITIES)) assert.ok(entityIds.has(id), `missing topic for entity ${id}`);
  for (const topic of topics.topics) assert.ok(TOPIC_EN[topic.slug], `missing English topic ${topic.slug}`);
});

test("seed sources are unique, full-text enabled and use supported transports", () => {
  assert.ok(sources.sources.length >= 18);
  assert.equal(new Set(sources.sources.map((source) => source.id)).size, sources.sources.length);
  for (const source of sources.sources) {
    assert.ok(["rss", "web_list"].includes(source.kind));
    assert.match(source.config.feedUrl ?? (source.config as { url?: string }).url ?? "", /^https?:\/\//);
    assert.equal(source.site_fulltext, true);
    assert.equal(source.syndicate_fulltext, true);
  }
});

test("security prompts keep exploitation evidence boundaries", () => {
  const prefilter = readFileSync(new URL("../industry/prompts/prefilter.md", import.meta.url), "utf8");
  const scoring = readFileSync(new URL("../industry/prompts/selection-score.md", import.meta.url), "utf8");
  const understanding = readFileSync(new URL("../industry/prompts/content-understanding.md", import.meta.url), "utf8");
  for (const text of [prefilter, scoring, understanding]) assert.match(text, /在野利用/);
  assert.match(scoring, /公开 PoC/);
  assert.match(understanding, /不得执行、补全或优化攻击步骤/);
});
