import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { Layout } from '../components/Layout';
import { usersApi } from '../services/api';
import type { User } from '../types';
import { Role } from '../types';

export function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    usersApi
      .list()
      .then(setUsers)
      .catch(() => toast.error('Erro ao carregar usuários.'))
      .finally(() => setLoading(false));
  }, []);

  const updateRole = async (id: string, role: Role) => {
    try {
      const updated = await usersApi.updateRole(id, role);
      setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));
      toast.success('Perfil atualizado.');
    } catch {
      toast.error('Erro ao atualizar.');
    }
  };

  return (
    <Layout>
      <h1 className="text-xl font-bold text-gray-900 mb-4">Usuários</h1>
      {loading ? (
        <p className="text-gray-500">Carregando...</p>
      ) : (
        <div className="overflow-x-auto bg-white rounded-lg border border-gray-200">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Nome</th>
                <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Email</th>
                <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Perfil</th>
                <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-2 text-gray-900">{u.name}</td>
                  <td className="px-4 py-2 text-gray-600">{u.email}</td>
                  <td className="px-4 py-2">{u.role}</td>
                  <td className="px-4 py-2">
                    <select
                      value={u.role}
                      onChange={(e) => updateRole(u.id, e.target.value as Role)}
                      className="border rounded px-2 py-1 text-sm"
                    >
                      <option value={Role.USER}>USER</option>
                      <option value={Role.ADMIN}>ADMIN</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
}
