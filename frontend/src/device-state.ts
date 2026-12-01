// Small per-device state only: recent notes, last position per note, local uploads. Never the library.
const RECENT_LIMIT = 20;
export interface LocalNote { id: string; title: string; filename: string; body: string; addedAt: number }

let database: Promise<IDBDatabase> | undefined;
function open() {
  database ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("horus-device", 1);
    request.onupgradeneeded = () => { for (const store of ["recent", "positions", "uploads"]) request.result.createObjectStore(store); };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => { database = undefined; reject(request.error); };
  });
  return database;
}
async function run<T>(store: string, mode: IDBTransactionMode, act: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(store, mode);
    const request = act(transaction.objectStore(store));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onerror = transaction.onabort = () => reject(transaction.error);
  });
}

export const getRecent = async () => (await run<string[] | undefined>("recent", "readonly", (s) => s.get("ids"))) ?? [];
export async function addRecent(id: string) {
  const ids = [id, ...(await getRecent()).filter((item) => item !== id)].slice(0, RECENT_LIMIT);
  await run("recent", "readwrite", (s) => s.put(ids, "ids"));
  return ids;
}
export const getPosition = (id: string) => run<string | undefined>("positions", "readonly", (s) => s.get(id));
export const setPosition = (id: string, fragment: string) => run("positions", "readwrite", (s) => s.put(fragment, id));
export const listLocalNotes = async () => (await run<LocalNote[]>("uploads", "readonly", (s) => s.getAll())).sort((a, b) => b.addedAt - a.addedAt);
export const getLocalNote = (id: string) => run<LocalNote | undefined>("uploads", "readonly", (s) => s.get(id));
export const putLocalNote = (note: LocalNote) => run("uploads", "readwrite", (s) => s.put(note, note.id));
