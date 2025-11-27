interface ConfirmDeleteModalProps {
  open: boolean;
  name: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function ConfirmDeleteModal({
  open,
  name,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/30 flex items-center justify-center">
      <div className="w-[320px] bg-white rounded-2xl shadow-xl p-6">
        <h2 className="text-[18px] font-medium mb-2">Delete item?</h2>
        <p className="text-[15px] text-dr-muted">
          Are you sure you want to delete
          <span className="inline-block font-medium text-black break-all">
            {name}
            <span className="font-normal text-dr-muted">?</span>
          </span>
          This action cannot be undone.
        </p>

        <div className="flex justify-end gap-3 pt-3">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200"
          >
            Cancel
          </button>

          <button
            onClick={onConfirm}
            className="px-4 py-2 rounded-xl bg-red-600 text-white hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
