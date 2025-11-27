import { openDB } from "idb";

const DB_NAME = "dataroom";
const DB_VERSION = 7;
const STORE_FILES = "files";

async function getDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_FILES)) {
        const store = db.createObjectStore(STORE_FILES, { keyPath: "id" });
        store.createIndex("id", "id", { unique: true });
      }
    },
  });
}

export async function saveFileBlob(id: string, blob: Blob) {
  const db = await getDB();
  await db.put(STORE_FILES, { id, blob });
}

export async function loadFileBlob(id: string): Promise<Blob | null> {
  const db = await getDB();
  const item = await db.get(STORE_FILES, id);
  return item?.blob ?? null;
}

export async function deleteFileBlob(id: string) {
  const db = await getDB();
  await db.delete(STORE_FILES, id);
}
