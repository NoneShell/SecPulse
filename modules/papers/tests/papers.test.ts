import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, test } from "node:test";
import { closeDb, sql } from "@aihot/backend/db";
import { listPapers, paperDetail } from "../data.ts";

const suffix = randomUUID().slice(0, 8);
const source = `papers-test-${suffix}`;
const article = `paperstest${suffix}`;
const paper = `paper_${suffix}`;

after(closeDb);

test("paper library lists public papers and exposes structured detail", async () => {
  const now = new Date();
  await sql`INSERT INTO sources (id,name,kind,tier,participation_mode) VALUES (${source},'Paper Test','rss','T1','editorial')`;
  await sql`INSERT INTO articles (id,source_id,identity_key,url,title,discovered_at,timeline_at,processing_state,grouping_status)
    VALUES (${article},${source},${article},'https://example.org/paper','Original paper',${now},${now},'analyzed','complete')`;
  await sql`INSERT INTO publications (article_id,source_id,url,title,summary,category,channel,discovered_at,timeline_at,sort_at,eligible,selected,seat,visible_after,visibility)
    VALUES (${article},${source},'https://example.org/paper','Security Paper','Summary','papers','news',${now},${now},${now},true,true,true,${now},'public')`;
  await sql`INSERT INTO paper_library (id,canonical_key,normalized_title,title,authors,abstract,venue,publication_kind,published_year,source_url,pdf_url,primary_article_id,selected,score,published_at,pdf_status,analysis_status,analysis)
    VALUES (${paper},${`doi:10.0000/${suffix}`},'security paper','Security Paper',${sql.json(['Alice','Bob'])},'Abstract','USENIX Security','peer_reviewed',2026,'https://example.org/paper','https://example.org/paper.pdf',${article},true,88,${now},'parsed','complete',${sql.json({oneLine:'One line',researchQuestion:'Q',threatModel:'T',method:'M',evidence:'E',keyResults:['R'],limitations:['L'],artifacts:[],practitionerValue:'P',topics:['系统安全']})})`;
  await sql`INSERT INTO paper_article_links (article_id,paper_id,relation) VALUES (${article},${paper},'published')`;

  const list = await listPapers({ selected: true, kind: "peer_reviewed" });
  assert.equal(list.total, 1);
  assert.equal(list.items[0]?.id, paper);
  assert.equal(list.items[0]?.analysis?.oneLine, "One line");
  const detail = await paperDetail(paper);
  assert.deepEqual(detail?.paper.articleIds, [article]);

  await sql`UPDATE publications SET visibility='withdrawn' WHERE article_id=${article}`;
  assert.equal((await listPapers({})).total, 0, "withdrawn papers leave the public module");
});
