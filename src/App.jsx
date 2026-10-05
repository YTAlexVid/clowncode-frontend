import { Navigate, Route, Routes } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import CatalogPage from './pages/CatalogPage';
import ProblemPage from './pages/ProblemPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="/tasks" element={<CatalogPage />} />
      <Route path="/tasks/:id" element={<ProblemPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
