import { useCallback, useState } from "react";
import type { DataroomItem } from "../types";
import { useDataroomStore } from "../store/dataroomStore";
import { loadFileBlob, deleteFileBlob } from "../storage/fileStorage";

export function useItemActions(
  setPreviewFile: (f: { id: string; name: string } | null) => void
) {
  const { dispatch } = useDataroomStore();
  const [deleteTarget, setDeleteTarget] = useState<DataroomItem | null>(null);

  const openFolder = useCallback(
    (id: string) => {
      dispatch({ type: "SET_CURRENT_FOLDER", payload: { id } });
    },
    [dispatch]
  );

  const renameItem = useCallback(
    (item: { id: string; name: string }, newName: string) => {
      dispatch({
        type: "RENAME_ITEM",
        payload: {
          id: item.id,
          name: newName,
        },
      });
    },
    [dispatch]
  );

  const requestDelete = (item: DataroomItem) => {
    setDeleteTarget(item);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    dispatch({ type: "DELETE_ITEM", payload: { id: deleteTarget.id } });
    setDeleteTarget(null);
  };

  const cancelDelete = () => setDeleteTarget(null);

  const deleteItem = useCallback(
    (item: DataroomItem) => {
      if (item.type === "file") {
        setPreviewFile(null);
        deleteFileBlob(item.id).catch(() => {
          // ignore errors
        });
      }

      dispatch({
        type: "DELETE_ITEM",
        payload: { id: item.id },
      });
    },
    [dispatch, setPreviewFile]
  );

  const previewItem = useCallback(
    async (item: DataroomItem) => {
      if (item.type !== "file") return;

      const blob = await loadFileBlob(item.id);
      if (!blob) {
        alert("File data not found. Try re-uploading this file.");
        return;
      }

      setPreviewFile({
        id: item.id,
        name: item.name,
      });
    },
    [setPreviewFile]
  );

  return {
    openFolder,
    renameItem,
    deleteItem,
    previewItem,
    deleteTarget,
    requestDelete,
    confirmDelete,
    cancelDelete,
  };
}
