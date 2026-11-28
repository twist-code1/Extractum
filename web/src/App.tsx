import DashboardPage from "./pages/DashboardPage";
import LandingPage from "./pages/LandingPage";
import { useAuth } from "./features/auth/AuthContext";

export function App() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-zinc-950 text-zinc-400">
        Loading workspace...
      </div>
    );
  }

  return user ? <DashboardPage /> : <LandingPage />;
}