import { openDB } from "idb";

const DB_NAME = "dataroom";
const DB_VERSION = 3;
const STORE_THUMBS = "thumbs";

async function getDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_THUMBS)) {
        db.createObjectStore(STORE_THUMBS, { keyPath: "id" });
      }
    },
  });
}

export async function saveThumbnail(id: string, png: Blob) {
  const db = await getDB();
  await db.put(STORE_THUMBS, { id, png });
}

export async function loadThumbnail(id: string): Promise<Blob | null> {
  const db = await getDB();
  const row = await db.get(STORE_THUMBS, id);
  return row?.png ?? null;
}

export async function deleteThumbnail(id: string) {
  const db = await getDB();
  await db.delete(STORE_THUMBS, id);
}
