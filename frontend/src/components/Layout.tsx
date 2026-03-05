import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Role } from '../types';
import { Button } from './Button';

interface LayoutProps {
  children: ReactNode;
  unreadCount?: number;
}

export function Layout({ children, unreadCount = 0 }: LayoutProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to={user?.role === Role.ADMIN ? '/admin' : '/'} className="font-semibold text-gray-800">
            Notificações
          </Link>
          {user?.role === Role.USER && (
            <Link to="/" className="text-gray-600 hover:text-gray-900">
              Minhas notificações
              {unreadCount > 0 && (
                <span className="ml-1 inline-flex items-center justify-center px-2 py-0.5 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                  {unreadCount}
                </span>
              )}
            </Link>
          )}
          {user?.role === Role.ADMIN && (
            <>
              <Link to="/admin" className="text-gray-600 hover:text-gray-900">
                Usuários
              </Link>
              <Link to="/admin/create" className="text-gray-600 hover:text-gray-900">
                Nova notificação
              </Link>
              <Link to="/admin/sent" className="text-gray-600 hover:text-gray-900">
                Enviadas
              </Link>
            </>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">{user?.email}</span>
          <Button variant="ghost" onClick={handleLogout}>
            Sair
          </Button>
        </div>
      </header>
      <main className="max-w-4xl mx-auto p-4">{children}</main>
    </div>
  );
}
