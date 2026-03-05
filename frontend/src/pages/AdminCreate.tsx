import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { Layout } from '../components/Layout';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { notificationsApi, usersApi } from '../services/api';

interface UserOption {
  id: string;
  name: string;
  email: string;
}

export function AdminCreate() {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [users, setUsers] = useState<UserOption[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [sendToAll, setSendToAll] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(true);

  useEffect(() => {
    usersApi
      .forNotification()
      .then(setUsers)
      .catch(() => toast.error('Erro ao carregar usuários.'))
      .finally(() => setLoadingUsers(false));
  }, []);

  const toggleUser = (id: string) => {
    setSelectedIds((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) {
      toast.error('Preencha título e corpo.');
      return;
    }
    setLoading(true);
    try {
      const userIds = sendToAll ? undefined : Array.from(selectedIds);
      await notificationsApi.create({ title: title.trim(), body: body.trim(), userIds });
      toast.success('Notificação enviada.');
      setTitle('');
      setBody('');
      setSelectedIds(new Set());
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erro ao enviar.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <h1 className="text-xl font-bold text-gray-900 mb-4">Nova notificação</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-w-2xl">
        <Input
          label="Título"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          maxLength={200}
        />
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-700">Corpo da mensagem</label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            required
            rows={5}
            className="border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={sendToAll}
              onChange={(e) => setSendToAll(e.target.checked)}
            />
            Enviar para todos os usuários (perfil USER)
          </label>
          {!sendToAll && (
            <div className="border border-gray-200 rounded p-3 max-h-48 overflow-y-auto">
              {loadingUsers ? (
                <p className="text-sm text-gray-500">Carregando usuários...</p>
              ) : (
                users.map((u) => (
                  <label key={u.id} className="flex items-center gap-2 py-1">
                    <input
                      type="checkbox"
                      checked={selectedIds.has(u.id)}
                      onChange={() => toggleUser(u.id)}
                    />
                    <span className="text-sm">{u.name} ({u.email})</span>
                  </label>
                ))
              )}
            </div>
          )}
        </div>
        <Button type="submit" disabled={loading || (!sendToAll && selectedIds.size === 0)}>
          {loading ? 'Enviando...' : 'Enviar notificação'}
        </Button>
      </form>
    </Layout>
  );
}
