import React, { useState } from "react";
import type { DataroomItem } from "../../types";

interface FolderRowProps {
  folder: DataroomItem;
  onOpen: () => void;
  onRename: () => void;
  onDeleteRequest: () => void;
}

export default function FolderRow({
  folder,
  onOpen,
  onRename,
  onDeleteRequest,
}: FolderRowProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const toggleMenu = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setMenuOpen((prev) => !prev);
  };

  const handleRename = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setMenuOpen(false);
    onRename();
  };

  const handleDelete = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setMenuOpen(false);
    onDeleteRequest();
  };

  return (
    <div
      onClick={onOpen}
      className="
        group relative
        w-40 h-21
        bg-white border border-[#e5e7eb]
        rounded-2xl
        hover:shadow-md
        transition
        cursor-pointer
        p-3
        flex flex-col
      "
    >
      {/* top row: icon + menu */}
      <div className="flex items-start justify-between">
        <div className="text-[26px]">📁</div>

        <button
          className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-gray-100"
          onClick={toggleMenu}
        >
          ⋮
        </button>
      </div>

      {/* DROPDOWN MENU */}
      {menuOpen && (
        <div
          className="
            absolute right-2 top-10
            z-20 w-32
            rounded-xl border border-[#ddd]
            bg-white shadow-lg
            text-[13px]
          "
          onClick={(e) => e.stopPropagation()}
        >
          <button
            className="block w-full px-3 py-2 text-left hover:bg-gray-100"
            onClick={handleRename}
          >
            Rename
          </button>

          <button
            className="block w-full px-3 py-2 text-left text-red-600 hover:bg-red-50"
            onClick={handleDelete}
          >
            Delete
          </button>
        </div>
      )}

      {/* folder name */}
      <div className="mt-auto text-[14px] font-medium truncate text-gray-800">
        {folder.name}
      </div>
    </div>
  );
}
