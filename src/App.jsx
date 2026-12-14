import { Navigate, Route, Routes } from 'react-router-dom';
import { getToken } from './api/auth';
import LoginPage from './pages/LoginPage';
import CatalogPage from './pages/CatalogPage';
import ProblemPage from './pages/ProblemPage';
import ChatPage from './pages/ChatPage';
import VerifyEmailPage from './pages/VerifyEmailPage';
import ProfilePage from './pages/ProfilePage';
import SubmissionsPage from './pages/SubmissionsPage';
import PrivateChatPage from './pages/PrivateChatPage';
import TaskEditPage from './pages/TaskEditPage';
import RequireRole from './components/RequireRole';
import RegisterPage from './pages/RegisterPage';
import TaskSearchPage from './pages/TaskSearchPage';
import AdminUsersPage from './pages/AdminUsersPage';

// Закрытые страницы доступны только с токеном, иначе - экран входа
function RequireAuth({ children }) {
  return getToken() ? children : <Navigate to="/" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />
      <Route path="/search" element={<TaskSearchPage />} />
      <Route path="/profile" element={<RequireAuth><ProfilePage /></RequireAuth>} />
      <Route path="/submissions" element={<RequireAuth><SubmissionsPage /></RequireAuth>} />
      <Route path="/messages" element={<RequireAuth><PrivateChatPage /></RequireAuth>} />
      <Route path="/tasks" element={<RequireAuth><CatalogPage /></RequireAuth>} />
      <Route path="/admin/users" element={<RequireRole roles={['admin']}><AdminUsersPage /></RequireRole>} />
      <Route path="/tasks/new" element={<RequireRole roles={['admin']}><TaskEditPage /></RequireRole>} />
      <Route path="/tasks/:id/edit" element={<RequireRole roles={['admin']}><TaskEditPage /></RequireRole>} />
      <Route path="/tasks/:id" element={<RequireAuth><ProblemPage /></RequireAuth>} />
      <Route path="/chat" element={<RequireAuth><ChatPage /></RequireAuth>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
