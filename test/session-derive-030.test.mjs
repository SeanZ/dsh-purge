import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import {
  ALL_PATCHES,
  applyPatches,
  patchStatusDetail,
  revertAll,
} from "../lib/core.js";

const DERIVE_FIXTURE = [
  "class Session {",
  "\tderiveMessages() {",
  "\t\tfor (const seq of nodes.slice(this.derivedNodes)) {",
  "\t\t\tconst msg = this.deriveEventMessage(this.log[seq]);",
  "\t\t\tif (msg) this.derived.push(msg);",
  "\t\t}",
  "\t}",
  "}",
  "",
].join("\n");

const SESSION_ONLY_FIXTURE = [
  "export function deriveEventMessage(event) {",
  '\tswitch (event.type) {',
  '\t\tcase "user/message": return event.data;',
  "\t\tdefault: return null;",
  "\t}",
  "}",
  "",
].join("\n");

const patch58 = ALL_PATCHES.find((p) => p.id === 58);

test("#58 targets dsh-session-store on DSH 0.3.0+ without touching dsh-session", async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "purge-session-derive-030-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const aiBase = path.join(dir, "node_modules", "@deepseek-ai");
  const sessionFile = path.join(aiBase, "dsh-session", "lib", "index.js");
  const storeFile = path.join(aiBase, "dsh-session-store", "lib", "index.js");
  fs.mkdirSync(path.dirname(sessionFile), { recursive: true });
  fs.mkdirSync(path.dirname(storeFile), { recursive: true });
  fs.writeFileSync(sessionFile, SESSION_ONLY_FIXTURE);
  fs.writeFileSync(storeFile, DERIVE_FIXTURE);

  const envBackup = { DSH_BASE: process.env.DSH_BASE, DSH_HOME: process.env.DSH_HOME };
  process.env.DSH_BASE = aiBase;
  process.env.DSH_HOME = path.join(dir, "home");
  fs.mkdirSync(process.env.DSH_HOME, { recursive: true });
  t.after(() => {
    if (envBackup.DSH_BASE === undefined) delete process.env.DSH_BASE;
    else process.env.DSH_BASE = envBackup.DSH_BASE;
    if (envBackup.DSH_HOME === undefined) delete process.env.DSH_HOME;
    else process.env.DSH_HOME = envBackup.DSH_HOME;
  });

  const before = await patchStatusDetail(aiBase, [patch58], { surface: "web" });
  assert.equal(before.status[58], "pending");

  const report = await applyPatches(aiBase, [patch58], { surface: "web" });
  assert.equal(report[0].status, "applied");
  assert.ok(fs.readFileSync(storeFile, "utf8").includes("[dsh-purge] omit empty rewind markers from derived history"));
  assert.equal(fs.readFileSync(sessionFile, "utf8"), SESSION_ONLY_FIXTURE);

  const after = await patchStatusDetail(aiBase, [patch58], { surface: "web" });
  assert.equal(after.status[58], "applied");

  await revertAll(aiBase);
  assert.equal(fs.readFileSync(storeFile, "utf8"), DERIVE_FIXTURE);
});

test("#58 falls back to dsh-session on DSH 0.2.x when dsh-session-store is absent", async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "purge-session-derive-02x-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const aiBase = path.join(dir, "node_modules", "@deepseek-ai");
  const sessionFile = path.join(aiBase, "dsh-session", "lib", "index.js");
  fs.mkdirSync(path.dirname(sessionFile), { recursive: true });
  fs.writeFileSync(sessionFile, DERIVE_FIXTURE);

  const envBackup = { DSH_BASE: process.env.DSH_BASE, DSH_HOME: process.env.DSH_HOME };
  process.env.DSH_BASE = aiBase;
  process.env.DSH_HOME = path.join(dir, "home");
  fs.mkdirSync(process.env.DSH_HOME, { recursive: true });
  t.after(() => {
    if (envBackup.DSH_BASE === undefined) delete process.env.DSH_BASE;
    else process.env.DSH_BASE = envBackup.DSH_BASE;
    if (envBackup.DSH_HOME === undefined) delete process.env.DSH_HOME;
    else process.env.DSH_HOME = envBackup.DSH_HOME;
  });

  const report = await applyPatches(aiBase, [patch58], { surface: "web" });
  assert.equal(report[0].status, "applied");
  assert.ok(fs.readFileSync(sessionFile, "utf8").includes("[dsh-purge] omit empty rewind markers from derived history"));
});
