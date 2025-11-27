import { useState, useEffect } from "react";
import { loadFileBlob } from "../../storage/fileStorage";

interface FilePreviewModalProps {
  id: string;
  name: string;
  onClose: () => void;
}

export function FilePreviewModal({ id, name, onClose }: FilePreviewModalProps) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;

    const load = async () => {
      const blob = await loadFileBlob(id);
      if (!blob || !alive) return; // 🔥 не пробуємо створювати URL з null

      const u = URL.createObjectURL(blob);
      setUrl(u);
    };

    load();

    return () => {
      alive = false;
      if (url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [id]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="flex h-[90vh] w-[90vw] max-w-5xl flex-col rounded-2xl bg-white shadow-xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-dr-border px-4 py-3">
          <h2 className="max-w-[70%] truncate text-[16px] font-medium text-dr-text">
            {name}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-pill bg-black px-4 py-1.5 text-sm font-medium text-white hover:bg-dr-primary-hover"
          >
            Close
          </button>
        </div>

        <div className="flex-1">
          {url ? (
            <iframe src={url} title={name} className="h-full w-full" />
          ) : (
            <div className="flex items-center justify-center w-full h-full text-gray-400">
              Loading…
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
