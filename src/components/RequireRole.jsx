import { Navigate } from 'react-router-dom';
import { getRole, getToken } from '../api/auth';

export default function RequireRole({ roles, children }) {
  if (!getToken()) return <Navigate to="/" replace />;
  return roles.includes(getRole()) ? children : <Navigate to="/tasks" replace />;
}
