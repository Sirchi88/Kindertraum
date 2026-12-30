// Winziger IndexedDB-Speicher. Fällt auf localStorage zurück, wenn IndexedDB fehlt.
const NAME = 'kindertraum', STORE = 'kv';
let opened: Promise<IDBDatabase> | undefined;
const open = () => opened ??= new Promise<IDBDatabase>((ok, no) => {
  const r = indexedDB.open(NAME, 1);
  r.onupgradeneeded = () => r.result.createObjectStore(STORE);
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); r.onblocked = () => no(new Error('blocked'));
});
const run = async <T,>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>) => {
  const db = await open();
  return new Promise<T>((ok, no) => { const t = db.transaction(STORE, mode), r = f(t.objectStore(STORE)); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); });
};
export async function dbGet<T>(key: string): Promise<T | undefined> {
  try { return await run('readonly', s => s.get(key)) as T | undefined; }
  catch { try { return JSON.parse(localStorage.getItem(NAME + ':' + key) ?? 'null') ?? undefined; } catch { return undefined; } }
}
/** Große Dateien wie eigene Lieder. Meldet, ob das Speichern geklappt hat. */
export async function dbPutFile(key: string, file: Blob): Promise<boolean> { try { await run('readwrite', s => s.put(file, key)); return (await run<number>('readonly', s => s.count(key))) > 0; } catch { return false; } }
export async function dbDelete(key: string): Promise<void> { try { await run('readwrite', s => s.delete(key) as IDBRequest<undefined>); } catch { /* war nicht gespeichert */ } }
export async function dbSet(key: string, value: unknown): Promise<void> {
  try { await run('readwrite', s => s.put(value, key)); }
  catch { try { localStorage.setItem(NAME + ':' + key, JSON.stringify(value)); } catch { /* Gerät ohne Speicher: Spielstand gilt nur für diese Sitzung */ } }
}
