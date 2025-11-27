import { useState } from "react";
import { useDataroomStore } from "../../store/dataroomStore";
import RenameModal from "./RenameModal";
import { makeUniqueName } from "../../utils";
import { useAuth } from "../../store/authContext";

type RenameTarget = {
  id: string;
  name: string;
} | null;

export function DataroomListView() {
  const { state, dispatch } = useDataroomStore();
  const { user } = useAuth();
  const rooms = Object.values(state.datarooms);

  const [createOpen, setCreateOpen] = useState(false);
  const [createName, setCreateName] = useState("New Data Room");
  const [renameTarget, setRenameTarget] = useState<RenameTarget>(null);

  const handleOpenCreate = () => {
    const base = "New Data Room";
    const existingNames = rooms.map((r) => r.name);
    const unique = makeUniqueName(base, existingNames);
    setCreateName(unique);
    setCreateOpen(true);
  };

  const handleOpenRoom = (id: string) => {
    dispatch({ type: "SET_CURRENT_DATAROOM", payload: { id } });
  };

  return (
    <div>
      <h1 className="text-[32px] font-semibold text-dr-text mb-4">
        Data Rooms
      </h1>

      {rooms.length === 0 && (
        <p className="text-dr-muted text-[16px] mb-6">
          You don&apos;t have any data rooms yet.
        </p>
      )}

      <button
        type="button"
        onClick={handleOpenCreate}
        className="dr-btn-primary mb-6"
      >
        Create Data Room
      </button>

      {rooms.length > 0 && (
        <div className="grid gap-4">
          {rooms.map((room) => (
            <div
              key={room.id}
              className="px-6 py-4 rounded-2xl border border-[#E5E4E2] bg-white flex items-center justify-between"
            >
              <button
                type="button"
                className="text-left flex-1 cursor-pointer"
                onClick={() => handleOpenRoom(room.id)}
              >
                <h2 className="text-[18px] font-medium text-dr-text mb-1">
                  {room.name}
                </h2>
                <p className="text-[14px] text-dr-muted">
                  Updated {new Date(room.updatedAt).toLocaleDateString()}
                </p>
              </button>

              <button
                type="button"
                className="px-2 py-1 text-[14px] rounded-dr-element hover:bg-[#f3f3f3]"
                onClick={() =>
                  setRenameTarget({ id: room.id, name: room.name })
                }
              >
                ✏️
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Create dataroom */}
      <RenameModal
        open={createOpen}
        name={createName}
        onCancel={() => setCreateOpen(false)}
        onConfirm={(raw) => {
          const trimmed = raw.trim();
          if (!trimmed) {
            alert("Name cannot be empty.");
            return;
          }

          dispatch({
            type: "CREATE_DATAROOM",
            payload: {
              id: crypto.randomUUID(),
              name: trimmed,
              ownerId: user?.id || "",
            },
          });

          setCreateOpen(false);
        }}
      />

      {/* Rename existing dataroom */}
      <RenameModal
        open={!!renameTarget}
        name={renameTarget?.name || ""}
        onCancel={() => setRenameTarget(null)}
        onConfirm={(raw) => {
          if (!renameTarget) return;

          const trimmed = raw.trim();
          if (!trimmed) {
            alert("Name cannot be empty.");
            return;
          }

          dispatch({
            type: "RENAME_DATAROOM",
            payload: { id: renameTarget.id, name: trimmed },
          });

          setRenameTarget(null);
        }}
      />
    </div>
  );
}
