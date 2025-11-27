import { useEffect, useState } from "react";

export default function RenameModal({
  open,
  name,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  name: string;
  onCancel: () => void;
  onConfirm: (newName: string) => void;
}) {
  if (!open) return null;

  const [value, setValue] = useState(name);

  useEffect(() => {
    setValue(name);
  }, [name]);

  return (
    <div
      className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center"
      onClick={onCancel}
    >
      <div
        className="bg-white w-[320px] rounded-2xl shadow-xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-[18px] font-medium mb-3">Rename item</h2>

        <input
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="w-full px-3 py-2 border rounded-xl mb-5"
        />

        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-xl bg-gray-200 hover:bg-gray-300"
          >
            Cancel
          </button>

          <button
            onClick={() => onConfirm(value)}
            className="px-4 py-2 rounded-xl bg-black text-white hover:bg-neutral-800"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
