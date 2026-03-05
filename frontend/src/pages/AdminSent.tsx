import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { Layout } from '../components/Layout';
import { Button } from '../components/Button';
import { notificationsApi } from '../services/api';
import type { NotificationSent } from '../types';

export function AdminSent() {
  const [items, setItems] = useState<NotificationSent[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    notificationsApi
      .sent(page)
      .then((res) => {
        setItems(res.items);
        setTotal(res.total);
      })
      .catch(() => toast.error('Erro ao carregar.'))
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <Layout>
      <h1 className="text-xl font-bold text-gray-900 mb-4">Mensagens enviadas</h1>
      {loading ? (
        <p className="text-gray-500">Carregando...</p>
      ) : items.length === 0 ? (
        <p className="text-gray-500">Nenhuma mensagem enviada.</p>
      ) : (
        <div className="space-y-4">
          {items.map((n) => (
            <div
              key={n.id}
              className="bg-white border border-gray-200 rounded-lg p-4"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="font-semibold text-gray-900">{n.title}</h2>
                  <p className="text-sm text-gray-500">
                    {new Date(n.createdAt).toLocaleString('pt-BR')} · por {n.createdBy.name}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  onClick={() => setExpanded(expanded === n.id ? null : n.id)}
                >
                  {expanded === n.id ? 'Ocultar' : 'Ver corpo'}
                </Button>
              </div>
              {expanded === n.id && (
                <pre className="mt-2 p-2 bg-gray-50 rounded text-sm whitespace-pre-wrap text-gray-700">
                  {n.body}
                </pre>
              )}
              <p className="mt-2 text-sm text-gray-600">
                Destinatários: {n.recipients.map((r) => r.user.name).join(', ')}
              </p>
            </div>
          ))}
          {total > 20 && (
            <div className="flex justify-center gap-2 pt-4">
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
      )}
    </Layout>
  );
}
