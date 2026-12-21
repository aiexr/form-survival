import "fake-indexeddb/auto";
import test from "node:test";
import assert from "node:assert/strict";
import { createDraft, DraftConflict } from "../dist/index.js";
const f = () =>
  new File(["example bytes"], "test.txt", {
    type: "text/plain",
    lastModified: 123,
  });
test("restores file bytes, metadata and fields after reload", async () => {
  const id = crypto.randomUUID(),
    d = createDraft("abc", id);
  assert.equal(await d.restore(), null);
  const rev = await d.save({ text: "Hello" }, [f(), f()], null);
  const { fields, files, revision } = await createDraft("abc", id).restore();
  assert.deepEqual(fields, { text: "Hello" });
  assert.equal(revision, rev);
  assert.equal(files.length, 2);
  assert.equal(await files[1].text(), "example bytes");
  assert.equal(files[0].lastModified, 123);
  assert.equal(files[0].type, "text/plain");
  assert.equal(files[0].name, "test.txt");
  assert.equal(await createDraft("xyz", id).restore(), null);
  await d.clear(rev);
  assert.equal(await d.restore(), null);
});
test("race on initial save allows exactly one creation", async () => {
  const id = crypto.randomUUID();
  const results = await Promise.allSettled(
    [1, 2].map((n) => createDraft("race", id).save({ n }, [], null)),
  );
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  assert.ok(results.some((r) => r.reason instanceof DraftConflict));
});
test("prevents overwriting or clearing a newer revision", async () => {
  const a = createDraft("test", "a"),
    b = createDraft("test", "a");
  const old = await a.save({ v: 1 });
  await b.save({ v: 2 }, [], old);
  await assert.rejects(a.save({ v: 3 }, [], old), DraftConflict);
  await assert.rejects(a.clear(old), DraftConflict);
  assert.equal((await a.restore()).fields.v, 2);
});
test("ordered writes and clears, cached encryption of unchanged files", async () => {
  const d = createDraft("test", "b"),
    file = f();
  const read = file.arrayBuffer.bind(file);
  let calls = 0;
  file.arrayBuffer = () => {
    calls++;
    return read();
  };
  await Promise.all([d.save({ v: 1 }, [file]), d.save({ v: 2 }, [file])]);
  assert.equal(calls, 1);
  assert.equal((await d.restore()).fields.v, 2);
  await Promise.all([d.save({ v: 3 }), d.clear()]);
  assert.equal(await d.restore(), null);
});
test("bad input does not erase a good draft", async () => {
  const d = createDraft("test", "c");
  await d.save({ v: 1 });
  await assert.rejects(d.save({}, [{}]));
  await assert.rejects(d.save({ v: 1n }));
  assert.equal((await d.restore()).fields.v, 1);
});
