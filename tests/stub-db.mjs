// Minimal in-memory Dexie stand-in (key-based tables + rollback on tx failure)
export function makeDb(tableNames, keyOf = {}) {
  const data = {}; const db = {};
  for (const t of tableNames) {
    data[t] = new Map(); let auto = 0; const kf = keyOf[t] || (r => r.key);
    db[t] = {
      async get(k) { const v = data[t].get(k); return v ? structuredClone(v) : undefined; },
      async put(r) { if (db.__failOn === t) throw new Error('boom ' + t); const k = kf(r) ?? ++auto; data[t].set(k, structuredClone({ ...r })); return k; },
      async add(r) { const id = ++auto; data[t].set(id, { ...structuredClone(r), id }); return id; },
      async bulkPut(rs) { for (const r of rs) await this.put(r); },
      async clear() { data[t].clear(); },
      async delete(k) { data[t].delete(k); },
      async count() { return data[t].size; },
      async toArray() { return [...data[t].values()].map(v => structuredClone(v)); },
      where(q) { return { toArray: async () => [...data[t].values()].filter(r => Object.entries(q).every(([k, v]) => r[k] === v)).map(v => structuredClone(v)) }; },
    };
  }
  db.transaction = async (_mode, ...rest) => {
    const fn = rest.pop();
    const snap = Object.fromEntries(tableNames.map(t => [t, new Map([...data[t]].map(([k, v]) => [k, structuredClone(v)]))]));
    try { return await fn(); } catch (e) { for (const t of tableNames) data[t] = snap[t]; throw e; }
  };
  return db;
}
