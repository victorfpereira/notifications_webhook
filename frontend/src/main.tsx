import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './App';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { NotificationList } from './pages/NotificationList';
import { AdminUsers } from './pages/AdminUsers';
import { AdminCreate } from './pages/AdminCreate';
import { AdminSent } from './pages/AdminSent';
import { Role } from './types';
import './style.css';

createRoot(document.getElementById('app')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<NotificationList />} />
            <Route path="admin" element={<ProtectedRoute roles={[Role.ADMIN]} />}>
              <Route index element={<AdminUsers />} />
              <Route path="create" element={<AdminCreate />} />
              <Route path="sent" element={<AdminSent />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
