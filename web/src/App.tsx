import DashboardPage from './pages/DashboardPage';
import LandingPage from './pages/LandingPage';
import { useAuth } from './features/auth/AuthContext';
import type { WorkspaceUser } from './features/workspace/types';

function toWorkspaceUser(email: string, name?: string): WorkspaceUser {
  const displayName = name?.trim() || email.split('@')[0] || 'User';
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'U';

  return {
    name: displayName,
    email,
    initials,
  };
}

export function App() {
  const { user, isLoading, logout } = useAuth();

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-zinc-950 text-zinc-400">
        Loading workspace...
      </div>
    );
  }

  return user ? (
    <DashboardPage
      user={toWorkspaceUser(user.email, user.name)}
      onLogout={logout}
    />
  ) : (
    <LandingPage />
  );
}
