import MainShell from "./components/layout/MainShell";
import { DataroomProvider } from "./store/dataroomStore";
import { AuthProvider, useAuth } from "./store/authContext";
import { AuthScreen } from "./components/auth/AuthScreen";

function AppInner() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="p-6">Loading...</div>;
  }

  if (!user) {
    return <AuthScreen />;
  }

  return (
    <DataroomProvider userId={user.id}>
      <div className="min-h-screen flex items-center justify-center px-6 py-10 bg-dr-bg">
        <div className="w-full max-w-7xl">
          <MainShell />
        </div>
      </div>
    </DataroomProvider>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}

export default App;
