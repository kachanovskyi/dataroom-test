import React, {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useState,
} from "react";
import type { Dataroom, DataroomItem, FolderItem, FileItem } from "../types";
import { loadStoreState, saveStoreState } from "../storage/stateStorage";

export interface DataroomState {
  datarooms: Record<string, Dataroom>;
  items: Record<string, DataroomItem>;
  currentDataroomId: string | null;
  currentFolderId: string | null;
}

interface DataroomProviderProps {
  userId: string;
  children: React.ReactNode;
}

type CreateDataroomPayload = {
  name?: string;
  ownerId: string;
};

type CreateFolderPayload = {
  dataroomId: string;
  parentId: string | null;
  name: string;
  userId: string;
};

type UploadFileReadyPayload = {
  id: string;
  dataroomId: string;
  parentId: string | null;
  name: string;
  size: number;
  mimeType: string;
  thumbnail?: boolean;
  userId: string;
};

type RenameItemPayload = {
  id: string;
  name: string;
};

type DeleteItemPayload = {
  id: string;
};

type Action =
  | { type: "INIT_FROM_STORAGE"; payload: DataroomState }
  | { type: "CREATE_DATAROOM"; payload: CreateDataroomPayload }
  | { type: "SET_CURRENT_DATAROOM"; payload: { id: string | null } }
  | { type: "SET_CURRENT_FOLDER"; payload: { id: string | null } }
  | { type: "CREATE_FOLDER"; payload: CreateFolderPayload }
  | { type: "UPLOAD_FILE_READY"; payload: UploadFileReadyPayload }
  | { type: "RENAME_ITEM"; payload: RenameItemPayload }
  | { type: "DELETE_ITEM"; payload: DeleteItemPayload }
  | { type: "RENAME_DATAROOM"; payload: { id: string; name: string } };

const initialState: DataroomState = {
  datarooms: {},
  items: {},
  currentDataroomId: null,
  currentFolderId: null,
};

function nowISO() {
  return new Date().toISOString();
}

function createId(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2)}_${Date.now()}`;
}

function reducer(state: DataroomState, action: Action): DataroomState {
  switch (action.type) {
    case "INIT_FROM_STORAGE":
      return {
        ...state,
        ...action.payload,
      };

    case "CREATE_DATAROOM": {
      const id = createId("room");
      const rootFolderId = createId("folder");
      const createdAt = nowISO();
      const ownerId = action.payload.ownerId;

      const room: Dataroom = {
        id,
        name: action.payload.name || "New Data Room",
        rootFolderId,
        createdAt,
        updatedAt: createdAt,
        ownerId,
      };

      const rootFolder: FolderItem = {
        id: rootFolderId,
        dataroomId: id,
        parentId: null,
        name: "Root",
        type: "folder",
        createdAt,
        updatedAt: createdAt,
        userId: ownerId,
      };

      return {
        ...state,
        datarooms: { ...state.datarooms, [id]: room },
        items: { ...state.items, [rootFolderId]: rootFolder },
        currentDataroomId: id,
        currentFolderId: rootFolderId,
      };
    }

    case "SET_CURRENT_DATAROOM": {
      const id = action.payload.id;
      if (!id) {
        return { ...state, currentDataroomId: null, currentFolderId: null };
      }
      const room = state.datarooms[id];
      if (!room) return state;

      return {
        ...state,
        currentDataroomId: id,
        currentFolderId: room.rootFolderId,
      };
    }

    case "SET_CURRENT_FOLDER":
      return { ...state, currentFolderId: action.payload.id };

    case "CREATE_FOLDER": {
      const { dataroomId, parentId, name, userId } = action.payload;

      const id = createId("folder");
      const createdAt = nowISO();

      const folder: FolderItem = {
        id,
        dataroomId,
        parentId,
        name,
        type: "folder",
        createdAt,
        updatedAt: createdAt,
        userId,
      };

      return {
        ...state,
        items: {
          ...state.items,
          [id]: folder,
        },
        datarooms: {
          ...state.datarooms,
          [dataroomId]: {
            ...state.datarooms[dataroomId],
            updatedAt: createdAt,
          },
        },
      };
    }

    case "UPLOAD_FILE_READY": {
      const {
        id,
        dataroomId,
        parentId,
        name,
        size,
        mimeType,
        // contentUrl,
        userId,
        thumbnail
      } = action.payload;

      const now = nowISO();

      const file: FileItem = {
        id,
        dataroomId,
        parentId,
        name,
        type: "file",
        size,
        mimeType,
        // contentUrl,
        createdAt: now,
        updatedAt: now,
        userId,
        thumbnail: thumbnail ?? false,
      };

      return {
        ...state,
        items: {
          ...state.items,
          [id]: file,
        },
      };
    }

    case "RENAME_ITEM": {
      const { id, name } = action.payload;
      const item = state.items[id];
      if (!item) return state;

      return {
        ...state,
        items: {
          ...state.items,
          [id]: { ...item, name, updatedAt: nowISO() },
        },
      };
    }

    case "DELETE_ITEM": {
      const { id } = action.payload;
      const target = state.items[id];
      if (!target) return state;

      const itemsCopy = { ...state.items };

      function deleteRecursively(targetId: string) {
        const children = Object.values(itemsCopy).filter(
          (child) => child.parentId === targetId
        );

        for (const child of children) {
          deleteRecursively(child.id);
        }

        delete itemsCopy[targetId];
      }

      deleteRecursively(id);

      let currentFolderId = state.currentFolderId;
      if (currentFolderId === id) currentFolderId = target.parentId;

      return {
        ...state,
        items: itemsCopy,
        currentFolderId: currentFolderId ?? null,
      };
    }

    case "RENAME_DATAROOM": {
      const { id, name } = action.payload;
      const room = state.datarooms[id];
      if (!room) return state;

      return {
        ...state,
        datarooms: {
          ...state.datarooms,
          [id]: {
            ...room,
            name,
            updatedAt: nowISO(),
          },
        },
      };
    }

    default:
      return state;
  }
}

const DataroomContext = createContext<{
  state: DataroomState;
  dispatch: React.Dispatch<Action>;
} | null>(null);

export function DataroomProvider({ userId, children }: DataroomProviderProps) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [loadedOnce, setLoadedOnce] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      const loaded = await loadStoreState();
      if (!isMounted) return;

      if (loaded) {
        dispatch({
          type: "INIT_FROM_STORAGE",
          payload: loaded,
        });
      }

      setLoadedOnce(true);
    };

    load();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!loadedOnce) return;

    saveStoreState(state).catch((err) => {
      console.error("[STATE SAVE ERROR]", err);
    });
  }, [state, loadedOnce]);

  return (
    <DataroomContext.Provider value={{ state, dispatch }}>
      {children}
    </DataroomContext.Provider>
  );
}

export function useDataroomStore() {
  const ctx = useContext(DataroomContext);
  if (!ctx) {
    throw new Error("useDataroomStore must be used within DataroomProvider");
  }
  return ctx;
}
