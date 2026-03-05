import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

const getWsUrl = () => {
  const base = import.meta.env.VITE_WS_URL;
  if (base) return base;
  return window.location.origin;
};

export function useWebSocket(
  token: string | null,
  onNotification: (payload: {
    id: string;
    notificationId: string;
    title: string;
    body: string;
    readAt: null;
    createdAt: string;
  }) => void,
) {
  const socketRef = useRef<ReturnType<typeof io> | null>(null);

  useEffect(() => {
    if (!token) {
      socketRef.current?.disconnect();
      socketRef.current = null;
      return;
    }

    const url = getWsUrl();
    const socket = io(`${url}/notifications`, {
      path: '/socket.io',
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    socket.on('notification:new', onNotification);
    socketRef.current = socket;

    return () => {
      socket.off('notification:new');
      socket.disconnect();
      socketRef.current = null;
    };
  }, [token, onNotification]);
}
