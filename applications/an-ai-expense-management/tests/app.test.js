import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createApp } from "../backend/server.js";

test("an-ai-expense-management full-stack API, persistence, filtering, status update, and UI serving", async (t) => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "an-ai-expense-management-"));
  const { server } = createApp({ dataFile: path.join(tmpDir, "db.json") });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  t.after(() => {
    server.closeAllConnections?.();
    server.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  const health = await fetch(`${baseUrl}/api/health`);
  assert.equal(health.status, 200);
  const hData = await health.json();
  assert.equal(hData.createdBy, "RepoForge AI");

  const invalid = await fetch(`${baseUrl}/api/expenses`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "" }),
  });
  assert.equal(invalid.status, 400);

  const createRes = await fetch(`${baseUrl}/api/expenses`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: "Cloud GPU Inference Cluster",
      metric: 249.5,
      category: "Infrastructure",
      tags: "R&D, Production",
    }),
  });
  assert.equal(createRes.status, 201);
  const created = await createRes.json();

  const searchRes = await fetch(`${baseUrl}/api/expenses?q=${encodeURIComponent("Cloud")}`);
  const searched = await searchRes.json();
  assert.ok(searched.items.some((i) => i.id === created.item.id));

  const patchRes = await fetch(`${baseUrl}/api/expenses/${created.item.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: "Flagged" }),
  });
  assert.equal(patchRes.status, 200);
  const patched = await patchRes.json();
  assert.equal(patched.item.status, "Flagged");

  for (const badPatch of [{ title: "" }, { title: "   " }, { metric: -1 }, { metric: "not-a-number" }]) {
    const badPatchRes = await fetch(`${baseUrl}/api/expenses/${created.item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(badPatch),
    });
    assert.equal(badPatchRes.status, 400, `PATCH ${JSON.stringify(badPatch)} must be rejected`);
  }

  const insRes = await fetch(`${baseUrl}/api/insights`);
  const insights = await insRes.json();
  assert.ok(insights.totalCount >= 1);

  const uiRes = await fetch(`${baseUrl}/`);
  assert.equal(uiRes.status, 200);
  const html = await uiRes.text();
  assert.ok(html.includes("Created by RepoForge AI"));

  const delRes = await fetch(`${baseUrl}/api/expenses/${created.item.id}`, { method: "DELETE" });
  assert.equal(delRes.status, 200);
});
