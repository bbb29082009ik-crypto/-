import test from "node:test";
import assert from "node:assert/strict";
import { changeEntry, createJournal, importMissing, tripsKey } from "../src/travel/journalStore.js";
import { setImmediate } from "node:timers/promises";

const trip = (id, note) => ({ id, days: [{ target: "place=2", note }] });
const budget = "voya-budget-2-a-1";
const journal = { [tripsKey]: [trip("a","first")], [budget]: { daily: 50 } };

test("guest import is additive, repeatable and does not replace account budgets", () => {
  const guest = { [tripsKey]: [trip("a","old"),trip("b","second")], [budget]: { daily: 20 } };
  const next = importMissing(journal, guest);
  assert.deepEqual(next[tripsKey], [trip("b","second"),trip("a","first")]);
  assert.equal(next[budget].daily, 50);
  assert.equal(importMissing(next, guest), next);
});

test("removing a trip also removes its linked budgets only", () => {
  const other = { "voya-budget-2": {}, "voya-budget-2-b-1": {} };
  assert.deepEqual(changeEntry({...journal,...other}, tripsKey, []), {...other, [tripsKey]: []});
});

// Minimal PostgREST double with conditional updates and unique user IDs.
function backend() {
  const rows = new Map();
  return {
    rows, offline: false,
    from(name) {
      assert.equal(name, "voya_journals");
      const server = this;
      const filters = {};
      let insert, update;
      return {
        eq(k,v) { filters[k]=v; return this; },
        select() { return this; },
        insert(value) { insert=value; return this; },
        update(value) { update=value; return this; },
        abortSignal() { return this; },
        async maybeSingle() {
          if (server.offline) throw Error("offline");
          const id = insert?.user_id ?? filters.user_id;
          const row = rows.get(id);
          if (insert && row) return { error:{code:"23505"} };
          if (update && row?.revision !== filters.revision) return {data:null};
          if (insert || update) rows.set(id, structuredClone(insert || update));
          return {data:structuredClone(rows.get(id) ?? null)};
        },
      };
    },
  };
}

globalThis.window = new EventTarget();
globalThis.document = new EventTarget();
async function device(t, db, id = "one") {
  const store = createJournal(db, id, () => {});
  t.after(store.subscribe(() => {}));
  await setImmediate();
  return store;
}

test("two devices merge competing first saves, notes and budgets; users stay separate", async t => {
  const db=backend(), a=await device(t,db), b=await device(t,db);
  a.update(() => journal);
  b.update(() => ({[tripsKey]:[trip("b","second")]}));
  await a.sync();
  await b.sync();
  await b.sync();
  await a.sync();
  assert.equal(a.snapshot().entries[tripsKey].length,2);
  assert.deepEqual(a.snapshot().entries[budget],{daily:50});
  assert.deepEqual((await device(t,db,"other")).snapshot().entries,{});
});

test("concurrent edits of one note require a choice", async t => {
  const db=backend(), a=await device(t,db);
  a.update(() => journal);
  await a.sync();
  const b=await device(t,db);
  for (const [store,note] of [[a,"left"],[b,"right"]]) {
    store.update(data => changeEntry(data,tripsKey,[trip("a",note)]));
    await store.sync();
  }
  assert.equal(b.snapshot().status,"conflict");
  b.resolve("local");
  await b.sync();
  await a.sync();
  assert.equal(a.snapshot().entries[tripsKey][0].days[0].note,"right");
});

test("failed writes remain pending, edits during upload are sent next", async t => {
  const db=backend(), a=await device(t,db);
  db.offline=true;
  a.update(() => journal);
  await a.sync();
  assert.equal(a.snapshot().dirty,true);
  assert.equal(a.snapshot().status,"error");
  db.offline=false;
  const write=a.sync();
  a.update(data => changeEntry(data,"voya-name","Eva"));
  await write;
  await a.sync();
  assert.equal(db.rows.get("one").entries["voya-name"],"Eva");
  assert.equal(a.snapshot().dirty,false);
});
