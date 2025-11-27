import React, { useState } from "react";
import { useDataroomStore } from "../../store/dataroomStore";
import { FilePreviewModal } from "./FilePreviewModal";
import FolderRow from "./FolderRow";
import FileRow from "./FileRow";
import { useItemActions } from "../../hooks/useItemActions";
import ConfirmDeleteModal from "./ConfirmDeleteModal";
import RenameModal from "./RenameModal";
import { makeUniqueName } from "../../utils";
import { DataroomBreadcrumbs } from "./DataroomBreadcrumbs";
import { saveFileBlob } from "../../storage/fileStorage";
import { useAuth } from "../../store/authContext";
import { generatePdfThumbnail } from "../../utils/pdfThumbnail";
import { saveThumbnail } from "../../storage/thumbStorage";

type Breadcrumb = {
  id: string | null;
  label: string;
};

type SearchResult = {
  id: string;
  type: "file" | "folder";
  name: string;
  path: string;
  item: any;
};

export function DataroomDetailView() {
  const { state, dispatch } = useDataroomStore();
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  const [renameTarget, setRenameTarget] = useState<null | {
    id: string;
    name: string;
  }>(null);

  const [deleteConfirm, setDeleteConfirm] = useState<null | {
    id: string;
    name: string;
  }>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [createFolderOpen, setCreateFolderOpen] = useState(false);
  const [createFolderName, setCreateFolderName] = useState("New Folder");

  const room = state.currentDataroomId
    ? state.datarooms[state.currentDataroomId]
    : null;

  if (!room) return <div>Room not found</div>;

  const currentFolderId = state.currentFolderId ?? room.rootFolderId;

  const currentFolder =
    currentFolderId === room.rootFolderId
      ? null
      : state.items[currentFolderId ?? ""];

  const updatedLabel = new Date(room.updatedAt).toLocaleDateString();

  const [previewFile, setPreviewFile] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const { openFolder, renameItem, deleteItem, previewItem } =
    useItemActions(setPreviewFile);

  const allItemsCurrentFolder = Object.values(state.items).filter(
    (item) => item.dataroomId === room.id && item.parentId === currentFolderId
  );

  const folders = allItemsCurrentFolder.filter((i) => i.type === "folder");
  const files = allItemsCurrentFolder.filter((i) => i.type === "file");

  const hasAnyItems = folders.length > 0 || files.length > 0;

  const allItemsInRoom = Object.values(state.items).filter(
    (item) => item.dataroomId === room.id && item.id !== room.rootFolderId
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isSearching = normalizedQuery.length > 0;

  const buildItemPath = (startId: string): string => {
    const parts: string[] = [];
    let cursor: string | null | undefined = startId;

    while (cursor && cursor !== room.rootFolderId) {
      const node = state.items[cursor];
      if (!node) break;
      parts.unshift(node.name);
      cursor = node.parentId as string | null | undefined;
    }

    parts.unshift(room.name);
    return parts.join(" / ");
  };

  const searchResults: SearchResult[] = !isSearching
    ? []
    : allItemsInRoom.reduce((acc: SearchResult[], item) => {
        const path = buildItemPath(item.id);
        const nameLower = item.name.toLowerCase();
        const pathLower = path.toLowerCase();

        if (
          nameLower.includes(normalizedQuery) ||
          pathLower.includes(normalizedQuery)
        ) {
          acc.push({
            id: item.id,
            type: item.type as "file" | "folder",
            name: item.name,
            path,
            item,
          });
        }

        return acc;
      }, []);

  const handleUploadFiles = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const filesList = event.target.files;
    if (!filesList || !filesList.length) return;

    for (const file of Array.from(filesList)) {
      if (file.type !== "application/pdf") {
        alert("Only PDF files are supported");
        continue;
      }

      // 👇 1. generate ID
      const id = crypto.randomUUID();

      // 👇 2. save full file to indexedDB
      await saveFileBlob(id, file);

      // 👇 3. generate thumbnail (WORKS in browser)
      try {
        const thumb = await generatePdfThumbnail(file);
        await saveThumbnail(id, thumb);
      } catch (err) {
        console.warn("Thumbnail generation failed:", err);
      }

      // 👇 4. add item to store
      dispatch({
        type: "UPLOAD_FILE_READY",
        payload: {
          id,
          dataroomId: room.id,
          parentId: currentFolderId ?? room.rootFolderId,
          name: file.name,
          size: file.size,
          mimeType: file.type,
          userId: user.id,
          thumbnail: true,
        },
      });
    }

    event.target.value = "";
  };

  const buildBreadcrumbs = (): Breadcrumb[] => {
    const trail: Breadcrumb[] = [];

    let cursor = currentFolderId;
    while (cursor && cursor !== room.rootFolderId) {
      const folder = state.items[cursor];
      if (!folder?.parentId || folder.type !== "folder") break;

      trail.unshift({ id: folder.id, label: folder.name });
      cursor = folder.parentId;
    }

    trail.unshift({
      id: room.rootFolderId,
      label: room.name,
    });

    return trail;
  };

  const breadcrumbs = buildBreadcrumbs();

  const openCreateFolderModal = () => {
    const base = "New Folder";
    const siblingNames = Object.values(state.items)
      .filter((i) => i.dataroomId === room.id && i.parentId === currentFolderId)
      .map((i) => i.name);
    const defaultName = makeUniqueName(base, siblingNames);
    setCreateFolderName(defaultName);
    setCreateFolderOpen(true);
  };

  return (
    <div>
      <button
        className="inline-flex items-center px-3 py-1.5 mb-4 rounded-dr-element bg-[#f4f2f1] text-[14px]"
        onClick={() =>
          dispatch({ type: "SET_CURRENT_DATAROOM", payload: { id: null } })
        }
      >
        ← All Data Rooms
      </button>

      <DataroomBreadcrumbs
        breadcrumbs={breadcrumbs}
        onSelectFolder={(id) =>
          dispatch({
            type: "SET_CURRENT_FOLDER",
            payload: { id: id ?? room.rootFolderId },
          })
        }
      />

      <h1 className="text-[26px] font-semibold text-dr-text mb-1">
        {currentFolder ? currentFolder.name : room.name}
      </h1>

      <p className="text-dr-muted text-[14px] mb-6">
        {currentFolder ? (
          <>
            In data room: {room.name} · Updated {updatedLabel}
          </>
        ) : (
          <>Updated {updatedLabel}</>
        )}
      </p>

      <div className="flex items-center gap-3 mb-6">
        <button
          type="button"
          onClick={openCreateFolderModal}
          className="dr-btn-secondary"
        >
          New Folder
        </button>

        <label className="dr-btn-primary cursor-pointer">
          Upload PDF
          <input
            type="file"
            accept="application/pdf"
            multiple
            className="hidden"
            onChange={handleUploadFiles}
          />
        </label>

        <div className="ml-auto w-60">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search in this data room..."
            className="w-full rounded-dr-element border border-dr-border px-3 py-2 text-[14px] outline-none focus:ring-2 focus:ring-black/5"
          />
        </div>
      </div>

      <div className="flex-1 min-h-[600px] max-h-[800px] overflow-y-scroll">
        {isSearching ? (
          searchResults.length === 0 ? (
            <p className="text-dr-muted text-[14px]">
              No items match your search.
            </p>
          ) : (
            <div className="mt-8 space-y-3">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-dr-muted">
                Search results ({searchResults.length})
              </div>

              <div className="flex flex-col gap-2">
                {searchResults.map((result) => (
                  <button
                    key={result.id}
                    type="button"
                    onClick={() =>
                      result.type === "folder"
                        ? openFolder(result.id)
                        : previewItem(result.item)
                    }
                    className="flex flex-col items-start rounded-2xl border border-dr-border bg-white px-4 py-3 text-left hover:bg-[#f7f7f7]"
                  >
                    <span className="text-[14px] font-medium text-dr-text">
                      {result.type === "folder" ? "📁 " : "📄 "}
                      {result.name}
                    </span>
                    <span className="mt-1 text-[12px] text-dr-muted">
                      {result.path}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )
        ) : !hasAnyItems ? (
          <p className="text-dr-muted text-[14px]">
            This folder is empty. Create a folder or upload a file.
          </p>
        ) : (
          <div className="mt-8 space-y-10">
            {folders.length > 0 && (
              <div>
                <div className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-dr-muted">
                  Folders
                </div>

                <div className="grid grid-cols-[repeat(auto-fill,160px)] gap-6">
                  {folders.map((folder) => (
                    <FolderRow
                      key={folder.id}
                      folder={folder}
                      onOpen={() => openFolder(folder.id)}
                      onRename={() =>
                        setRenameTarget({ id: folder.id, name: folder.name })
                      }
                      onDeleteRequest={() =>
                        setDeleteConfirm({ id: folder.id, name: folder.name })
                      }
                    />
                  ))}
                </div>
              </div>
            )}

            {files.length > 0 && (
              <div>
                <div className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-dr-muted">
                  Files
                </div>

                <div className="grid grid-cols-[repeat(auto-fill,220px)] gap-6">
                  {files.map((file) => (
                    <FileRow
                      key={file.id}
                      file={file}
                      onOpen={() => previewItem(file)}
                      onRename={() =>
                        setRenameTarget({ id: file.id, name: file.name })
                      }
                      onDeleteRequest={() =>
                        setDeleteConfirm({ id: file.id, name: file.name })
                      }
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {previewFile && (
        <FilePreviewModal
          id={previewFile.id}
          name={previewFile.name}
          onClose={() => setPreviewFile(null)}
        />
      )}

      <ConfirmDeleteModal
        open={!!deleteConfirm}
        name={deleteConfirm?.name || ""}
        onCancel={() => setDeleteConfirm(null)}
        onConfirm={() => {
          if (!deleteConfirm) return;
          deleteItem({ id: deleteConfirm.id } as any);
          setDeleteConfirm(null);
        }}
      />

      <RenameModal
        open={!!renameTarget}
        name={renameTarget?.name || ""}
        onCancel={() => setRenameTarget(null)}
        onConfirm={(newNameRaw) => {
          if (!renameTarget) return;

          const trimmed = newNameRaw.trim();
          if (!trimmed) {
            alert("Name cannot be empty.");
            return;
          }

          const siblings = Object.values(state.items)
            .filter(
              (i) =>
                i.dataroomId === room.id &&
                i.parentId === currentFolderId &&
                i.id !== renameTarget.id
            )
            .map((i) => i.name.toLowerCase());

          if (siblings.includes(trimmed.toLowerCase())) {
            alert("An item with the same name already exists.");
            return;
          }

          renameItem(renameTarget, trimmed);
          setRenameTarget(null);
        }}
      />

      <RenameModal
        open={createFolderOpen}
        name={createFolderName}
        onCancel={() => setCreateFolderOpen(false)}
        onConfirm={(newNameRaw) => {
          const trimmed = newNameRaw.trim();
          if (!trimmed) {
            alert("Name cannot be empty.");
            return;
          }

          const siblings = Object.values(state.items)
            .filter(
              (i) => i.dataroomId === room.id && i.parentId === currentFolderId
            )
            .map((i) => i.name);

          const finalName = makeUniqueName(trimmed, siblings);

          dispatch({
            type: "CREATE_FOLDER",
            payload: {
              dataroomId: room.id,
              parentId: currentFolderId ?? room.rootFolderId,
              name: finalName,
              userId: user.id,
            },
          });

          setCreateFolderOpen(false);
        }}
      />
    </div>
  );
}
