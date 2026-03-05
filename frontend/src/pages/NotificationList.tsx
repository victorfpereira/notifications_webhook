import { useCallback, useEffect, useState } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useWebSocket } from '../hooks/useWebSocket';
import { Layout } from '../components/Layout';
import { Button } from '../components/Button';
import { notificationsApi } from '../services/api';
import type { NotificationItem } from '../types';

type Filter = 'all' | 'read' | 'unread';

export function NotificationList() {
  const { token } = useAuth();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [total, setTotal] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState<Filter>('all');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [detail, setDetail] = useState<NotificationItem | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await notificationsApi.my(page, filter);
      setItems(res.items);
      setTotal(res.total);
      setUnreadCount(res.unreadCount);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erro ao carregar.');
    } finally {
      setLoading(false);
    }
  }, [page, filter]);

  useEffect(() => {
    load();
  }, [load]);

  const onNewNotification = useCallback(
    (payload: { id: string; notificationId: string; title: string; body: string; readAt: null; createdAt: string }) => {
      setItems((prev) => [payload as NotificationItem, ...prev]);
      setTotal((t) => t + 1);
      setUnreadCount((u) => u + 1);
      toast.success(`Nova notificação: ${payload.title}`);
    },
    [],
  );

  useWebSocket(token, onNewNotification);

  const openDetail = async (item: NotificationItem) => {
    setDetail(item);
    if (!item.readAt) {
      try {
        await notificationsApi.markRead(item.id);
        setItems((prev) =>
          prev.map((i) => (i.id === item.id ? { ...i, readAt: new Date().toISOString() } : i)),
        );
        setUnreadCount((u) => Math.max(0, u - 1));
      } catch {
        toast.error('Erro ao marcar como lida.');
      }
    }
  };

  const markAllRead = async () => {
    try {
      await notificationsApi.markAllRead();
      setItems((prev) => prev.map((i) => ({ ...i, readAt: i.readAt ?? new Date().toISOString() })));
      setUnreadCount(0);
      toast.success('Todas marcadas como lidas.');
    } catch {
      toast.error('Erro ao marcar todas como lidas.');
    }
  };

  const toggleSelect = (id: string) => {
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const deleteOne = async (id: string) => {
    try {
      await notificationsApi.deleteOne(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
      setTotal((t) => Math.max(0, t - 1));
      setSelected((s) => { const n = new Set(s); n.delete(id); return n; });
      if (detail?.id === id) setDetail(null);
      toast.success('Notificação excluída.');
    } catch {
      toast.error('Erro ao excluir.');
    }
  };

  const deleteSelected = async () => {
    const ids = Array.from(selected);
    if (ids.length === 0) return;
    try {
      await notificationsApi.deleteBatch(ids);
      setItems((prev) => prev.filter((i) => !selected.has(i.id)));
      setTotal((t) => Math.max(0, t - ids.length));
      setSelected(new Set());
      if (detail && selected.has(detail.id)) setDetail(null);
      toast.success('Excluídas.');
    } catch {
      toast.error('Erro ao excluir.');
    }
  };

  const deleteAll = async () => {
    if (!confirm('Excluir todas as notificações?')) return;
    try {
      await notificationsApi.deleteAll();
      setItems([]);
      setTotal(0);
      setUnreadCount(0);
      setSelected(new Set());
      setDetail(null);
      toast.success('Todas excluídas.');
    } catch {
      toast.error('Erro ao excluir.');
    }
  };

  return (
    <Layout unreadCount={unreadCount}>
      <Toaster position="top-right" />
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold text-gray-900">Minhas notificações</h1>
          <div className="flex gap-2 flex-wrap">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as Filter)}
              className="border border-gray-300 rounded px-3 py-2"
            >
              <option value="all">Todas</option>
              <option value="unread">Não lidas</option>
              <option value="read">Lidas</option>
            </select>
            <Button variant="secondary" onClick={markAllRead}>
              Marcar todas como lidas
            </Button>
            {selected.size > 0 && (
              <Button variant="danger" onClick={deleteSelected}>
                Excluir selecionadas ({selected.size})
              </Button>
            )}
            <Button variant="danger" onClick={deleteAll}>
              Excluir todas
            </Button>
          </div>
        </div>

        {loading ? (
          <p className="text-gray-500">Carregando...</p>
        ) : items.length === 0 ? (
          <p className="text-gray-500">Nenhuma notificação.</p>
        ) : (
          <ul className="divide-y divide-gray-200 bg-white rounded-lg border border-gray-200">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-2 p-3 hover:bg-gray-50">
                <input
                  type="checkbox"
                  checked={selected.has(item.id)}
                  onChange={() => toggleSelect(item.id)}
                  className="rounded"
                />
                <button
                  type="button"
                  className="flex-1 text-left"
                  onClick={() => openDetail(item)}
                >
                  <span className={item.readAt ? 'text-gray-700' : 'font-semibold text-gray-900'}>
                    {item.title}
                  </span>
                  <span className="text-gray-500 text-sm ml-2">
                    {new Date(item.createdAt).toLocaleString('pt-BR')}
                  </span>
                </button>
                <Button variant="ghost" onClick={() => deleteOne(item.id)}>
                  Excluir
                </Button>
              </li>
            ))}
          </ul>
        )}

        {total > 20 && (
          <div className="flex justify-center gap-2">
            <Button
              variant="secondary"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Anterior
            </Button>
            <span className="py-2">
              Página {page} de {Math.ceil(total / 20)}
            </span>
            <Button
              variant="secondary"
              disabled={page >= Math.ceil(total / 20)}
              onClick={() => setPage((p) => p + 1)}
            >
              Próxima
            </Button>
          </div>
        )}
      </div>

      {detail && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-10 p-4"
          onClick={() => setDetail(null)}
        >
          <div
            className="bg-white rounded-lg max-w-lg w-full p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-bold text-gray-900 mb-2">{detail.title}</h2>
            <p className="text-gray-700 whitespace-pre-wrap">{detail.body}</p>
            <p className="text-sm text-gray-500 mt-2">
              {new Date(detail.createdAt).toLocaleString('pt-BR')}
            </p>
            <Button className="mt-4" onClick={() => setDetail(null)}>
              Fechar
            </Button>
          </div>
        </div>
      )}
    </Layout>
  );
}
