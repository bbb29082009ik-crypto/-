export const tripsKey = "voya-trips-v1";

function equal(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length &&
    keys.every(k => Object.hasOwn(b, k) && equal(a[k], b[k]));
}

// Resolve independent edits by trip ID or budget key. Never silently pick a
// winner when two devices changed the same record.
export function mergeJournal(base, local, remote, prefer) {
  let conflict = false;
  function choose(before, mine, theirs) {
    if (equal(before, mine)) return theirs;
    if (equal(before, theirs) || equal(mine, theirs)) return mine;
    conflict = true;
    return prefer === "remote" ? theirs : mine;
  }
  const entries = {};
  for (const key of new Set([...Object.keys(local), ...Object.keys(remote)])) {
    if (key === tripsKey) {
      const [old, left, right] = [base, local, remote].map(data =>
        new Map((data[key] || []).map(t => [t.id, t])));
      entries[key] = [...new Set([...left.keys(), ...right.keys()])]
        .map(id => choose(old.get(id), left.get(id), right.get(id))).filter(Boolean);
    } else {
      const value = choose(base[key], local[key], remote[key]);
      if (value !== undefined) entries[key] = value;
    }
  }
  return { entries, conflict };
}

export function importMissing(current, guest) {
  const result = { ...guest, ...current };
  const trips = current[tripsKey] || [];
  const ids = new Set(trips.map(t => t.id));
  const added = (guest[tripsKey] || []).filter(t => !ids.has(t.id));
  if (added.length) result[tripsKey] = [...added, ...trips];
  return equal(current, result) ? current : result;
}

export function changeEntry(entries, key, value) {
  const next = { ...entries, [key]: value };
  if (key === tripsKey) {
    const ids = new Set(value.map(t => t.id));
    for (const trip of entries[key] || []) {
      if (!ids.has(trip.id)) {
        for (const k of Object.keys(next)) {
          if (k.startsWith("voya-budget-") && k.slice(0, k.lastIndexOf("-")).endsWith("-" + trip.id)) delete next[k];
        }
      }
    }
  }
  return next;
}

export function createJournal(client, uid, validate) {
  let base = {}, current = base, revision = null, loaded = false;
  let running = false, timer, conflict, listener;
  let state = { entries: current, status: "loading", loaded };
  function publish(status) {
    state = { entries: current, status: status === "error" && current === base ? "loadError" : status, loaded, dirty: current !== base };
    listener?.();
  }
  function schedule() {
    clearTimeout(timer);
    publish(conflict ? "conflict" : "saving");
    if (!conflict) timer = setTimeout(sync, 400);
  }
  function reconcile(row, prefer) {
    const remote = row?.entries ?? {};
    validate(remote);
    const merged = mergeJournal(base, current, remote, prefer);
    if (merged.conflict && !prefer) {
      conflict = row;
      publish("conflict");
      return;
    }
    conflict = null;
    loaded = true;
    revision = row?.revision ?? null;
    base = remote;
    current = equal(merged.entries, base) ? base : merged.entries;
    if (current !== base) schedule();
    else publish("ready");
  }
  async function sync() {
    if (!listener || running || conflict) return;
    running = true;
    try {
      const table = () => client.from("voya_journals");
      const request = q => q.abortSignal(AbortSignal.timeout(12000)).maybeSingle();
      // Poll only the revision when idle; a journal may contain long notes.
      if (loaded && current === base && revision) {
        const check = await request(table().select("revision").eq("user_id", uid));
        if (check.error) throw check.error;
        if (check.data?.revision === revision && current === base) {
          if (state.status !== "ready") publish("ready");
          return;
        }
      }
      if (current !== base) {
        const snapshot = current;
        const payload = { entries: snapshot, revision: crypto.randomUUID() };
        const write = revision
          ? table().update(payload).eq("user_id", uid).eq("revision", revision)
          : table().insert({ user_id: uid, ...payload });
        const { data, error } = await request(write.select("revision"));
        if (error && error.code !== "23505") throw error;
        if (data) {
          base = snapshot;
          revision = data.revision;
          if (current !== base) schedule();
          else publish("ready");
          return;
        }
      }
      const { data, error } = await request(table().select("revision,entries").eq("user_id", uid));
      if (error) throw error;
      if (!loaded || (data?.revision ?? null) !== revision || current !== base) reconcile(data);
      else if (state.status !== "ready") publish("ready");
    } catch {
      publish("error");
    } finally {
      running = false;
    }
  }
  return {
    snapshot: () => state,
    subscribe(callback) {
      listener = callback;
      sync();
      const refresh = () => { if (!document.hidden) sync(); };
      const guard = e => {
        if (current !== base) { e.preventDefault(); e.returnValue = true; }
      };
      const interval = setInterval(refresh, 20000);
      window.addEventListener("beforeunload", guard);
      window.addEventListener("online", refresh);
      window.addEventListener("focus", refresh);
      document.addEventListener("visibilitychange", refresh);
      return () => {
        listener = null;
        clearTimeout(timer);
        clearInterval(interval);
        window.removeEventListener("beforeunload", guard);
        window.removeEventListener("online", refresh);
        window.removeEventListener("focus", refresh);
        document.removeEventListener("visibilitychange", refresh);
      };
    },
    sync,
    resolve: choice => reconcile(conflict, choice),
    update(fn) {
      if (!loaded) return false;
      current = fn(current);
      schedule();
      return true;
    },
  };
}
