import { PopupPage } from './pages/PopupPage';
import { LoginPage } from './pages/LoginPage';
import './App.css';
import { useAuth } from './features/auth/AuthContext';

function App() {
  const { user, isLoading, logout } = useAuth();
  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-zinc-950 text-zinc-400">
        Loading workspace...
      </div>
    );
  }
  return user ? (
    <PopupPage />
  ) : (
    <LoginPage />
  );
}

export default App;
