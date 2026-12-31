/* Dexie stand-in ONLY for E2E when ./vendor/dexie.min.js is absent (e.g. offline CI).
   Not shipped. Persists to localStorage so "reload" tests work. Real Dexie is preferred when present. */
(function () {
  const clone = v => (v === undefined ? v : JSON.parse(JSON.stringify(v)));
  class Collection {
    constructor(getRows, table) { this.get = getRows; this.t = table; }
    _next(fn) { return new Collection(async () => fn(await this.get()), this.t); }
    filter(f) { return this._next(r => r.filter(f)); }
    reverse() { return this._next(r => r.slice().reverse()); }
    limit(n) { return this._next(r => r.slice(0, n)); }
    async toArray() { return clone(await this.get()); }
    async count() { return (await this.get()).length; }
    async first() { return clone((await this.get())[0]); }
    async sortBy(f) { return clone((await this.get()).slice().sort((a, b) => (a[f] > b[f] ? 1 : a[f] < b[f] ? -1 : 0))); }
    async delete() { const rows = await this.get(); for (const r of rows) this.t._del(this.t._k(r)); return rows.length; }
    async each(fn) { for (const r of clone(await this.get())) fn(r); }
  }
  class Table {
    constructor(db, name, spec) {
      this.db = db; this.name = name;
      const pk = spec.split(',')[0].trim();
      this.auto = pk.startsWith('++'); this.pk = pk.replace('++', '').replace('&', '');
      this.ls = `dexieShim:${db.name}:${name}`;
      const saved = JSON.parse(localStorage.getItem(this.ls) || 'null');
      this.rows = new Map(saved ? saved.rows : []); this.seq = saved ? saved.seq : 0;
    }
    _k(r) { return r[this.pk]; }
    _save() { localStorage.setItem(this.ls, JSON.stringify({ rows: [...this.rows], seq: this.seq })); }
    _del(k) { this.rows.delete(k); this._save(); }
    async get(k) { return clone(this.rows.get(k)); }
    async put(r) { r = clone(r); if (this._k(r) == null) { if (!this.auto) throw new Error('no key'); r[this.pk] = ++this.seq; } else if (this.auto) this.seq = Math.max(this.seq, r[this.pk]); this.rows.set(this._k(r), r); this._save(); return this._k(r); }
    async add(r) { return this.put(r); }
    async bulkPut(rs) { for (const r of rs) await this.put(r); }
    async update(k, ch) { const r = this.rows.get(k); if (!r) return 0; this.rows.set(k, { ...r, ...clone(ch) }); this._save(); return 1; }
    async delete(k) { this._del(k); }
    async clear() { this.rows.clear(); this.seq = 0; this._save(); }
    async count() { return this.rows.size; }
    async toArray() { return clone([...this.rows.values()]); }
    where(q) {
      if (typeof q === 'string') return { equals: v => new Collection(async () => [...this.rows.values()].filter(r => r[q] === v), this) };
      return new Collection(async () => [...this.rows.values()].filter(r => Object.entries(q).every(([k, v]) => r[k] === v)), this);
    }
    orderBy(f) { return new Collection(async () => [...this.rows.values()].sort((a, b) => (a[f] > b[f] ? 1 : a[f] < b[f] ? -1 : 0)), this); }
  }
  function Dexie(name) { this.name = name; this._specs = {}; }
  Dexie.prototype.version = function (n) {
    const db = this;
    const v = { stores(def) { for (const [t, spec] of Object.entries(def)) { db._specs[t] = spec; db[t] = new Table(db, t, spec); } return v; }, upgrade() { return v; } };
    return v;
  };
  Dexie.prototype.open = async function () { return this; };
  Dexie.prototype.transaction = async function (mode, ...rest) {
    const fn = rest.pop(); const tabs = rest.flat();
    const snap = tabs.map(t => [t, new Map(t.rows), t.seq]);
    try { return await fn(); } catch (e) { for (const [t, m, s] of snap) { t.rows = m; t.seq = s; t._save(); } throw e; }
  };
  Dexie.prototype.delete = async function () { for (const t of Object.keys(this._specs)) await this[t].clear(); };
  window.Dexie = Dexie;
})();
