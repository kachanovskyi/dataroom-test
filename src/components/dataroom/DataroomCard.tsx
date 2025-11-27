import type { Dataroom } from "../../types";
import { useDataroomStore } from "../../store/dataroomStore";

type DataroomCardProps = {
  room: Dataroom;
};

export function DataroomCard({ room }: DataroomCardProps) {
  const { dispatch } = useDataroomStore();

  return (
    <div
      className="border border-dr-border rounded-dr-element p-5 cursor-pointer hover:shadow-md transition"
      onClick={() =>
        dispatch({ type: "SET_CURRENT_DATAROOM", payload: { id: room.id } })
      }
    >
      <h2 className="text-[20px] font-medium text-dr-text mb-2">
        {room.name}
      </h2>
      <p className="text-[14px] text-dr-muted">
        Updated {new Date(room.updatedAt).toLocaleDateString()}
      </p>
    </div>
  );
}
