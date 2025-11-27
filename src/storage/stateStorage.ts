import { openDatabase, STORE_STATE } from "./fileDB";
import type { DataroomState } from "../store/dataroomStore";

const STATE_KEY = "root";

export async function loadStoreState(): Promise<DataroomState | null> {
  const db = await openDatabase();
  const tx = db.transaction(STORE_STATE, "readonly");
  const store = tx.objectStore(STORE_STATE);

  return new Promise((resolve, reject) => {
    const req = store.get(STATE_KEY);

    req.onsuccess = () => {
      const record = req.result as { id: string; state: DataroomState } | undefined;
      resolve(record ? record.state : null);
    };

    req.onerror = () => reject(req.error);
  });
}

export async function saveStoreState(state: DataroomState) {
  const db = await openDatabase();
  const tx = db.transaction(STORE_STATE, "readwrite");
  const store = tx.objectStore(STORE_STATE);

  store.put({ id: STATE_KEY, state });

  return new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
