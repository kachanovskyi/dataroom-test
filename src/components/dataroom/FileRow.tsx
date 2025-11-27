import { useState, useEffect } from "react";
import type { FileItem } from "../../types";
import { loadThumbnail } from "../../storage/thumbStorage";

interface FileRowProps {
  file: FileItem;
  onRename: () => void;
  onDeleteRequest: () => void;
  onOpen: () => void;
}

export default function FileRow({
  file,
  onRename,
  onDeleteRequest,
  onOpen,
}: FileRowProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);

  useEffect(() => {
    // if (!file.thumbnail) return;

    let alive = true;
    let _url: string | null = null;

    loadThumbnail(file.id).then((blob) => {
      if (!blob || !alive) return;
      _url = URL.createObjectURL(blob);
      setThumbUrl(_url);
    });

    return () => {
      alive = false;
      if (_url) URL.revokeObjectURL(_url);
    };
  }, [file.id, file.thumbnail]);

  return (
    <div
      onClick={onOpen}
      className="
        group relative
        w-[220px] h-[220px]
        bg-white border border-dr-border
        rounded-[24px]
        shadow-sm hover:shadow-md
        cursor-pointer
        overflow-hidden flex flex-col
      "
    >
      <div className="flex justify-between px-3 py-2 items-center">
        <div className="text-[14px] font-medium truncate">📄 {file.name}</div>

        <button
          className="w-9 h-9 rounded-xl flex items-center justify-center font-bold hover:bg-dr-secondary-bg"
          onClick={(e) => {
            e.stopPropagation();
            setMenuOpen((prev) => !prev);
          }}
        >
          ⋮
        </button>
      </div>

      {menuOpen && (
        <div className="absolute right-3 top-10 z-20 w-32 rounded-xl border border-dr-border bg-white shadow-lg text-[13px]">
          <button
            type="button"
            className="block w-full px-3 py-2 text-left hover:bg-dr-secondary-bg"
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen(false);
              onRename();
            }}
          >
            Rename
          </button>
          <button
            type="button"
            className="block w-full px-3 py-2 text-left text-red-600 hover:bg-red-50"
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen(false);
              onDeleteRequest();
            }}
          >
            Delete
          </button>
        </div>
      )}

      <div className="flex-1 flex items-center justify-center px-3">
        {thumbUrl ? (
          <img
            src={thumbUrl}
            className="w-full h-[140px] rounded-xl object-cover"
          />
        ) : (
          <div className="w-full h-[140px] rounded-xl bg-dr-secondary-bg/60 flex items-center justify-center text-gray-400 text-4xl">
            📄
          </div>
        )}
      </div>
    </div>
  );
}
