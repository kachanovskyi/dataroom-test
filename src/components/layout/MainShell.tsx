import { useState } from "react";
import { useDataroomStore } from "../../store/dataroomStore";
import { DataroomListView } from "../dataroom/DataroomListView";
import { DataroomDetailView } from "../dataroom/DataroomDetailView";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../store/authContext";

export default function MainShell() {
  const { state } = useDataroomStore();
  const { user } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const isInsideRoom = state.currentDataroomId !== null;

  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error("Failed to sign out:", error);
        alert("Something went wrong while logging out. Please try again.");
      }
    } catch (err) {
      console.error("Unexpected sign out error:", err);
      alert("Unexpected error while logging out. Please try again.");
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="bg-dr-card rounded-dr-card p-8 shadow-sm min-h-[500px] h-[calc(100vh-80px)] overflow-scroll">
      <div className="mb-4 flex items-center justify-end">
        {user && (
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-dr-muted sm:inline">
              {user.email}
            </span>
            <button
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="rounded-full border border-dr-border px-3 py-1 text-xs font-medium text-dr-heading hover:bg-dr-muted focus:outline-none focus:ring-2 focus:ring-black/5 disabled:opacity-60"
            >
              {isLoggingOut ? "Logging out..." : "Log out"}
            </button>
          </div>
        )}
      </div>

      {isInsideRoom ? <DataroomDetailView /> : <DataroomListView />}
    </div>
  );
}
