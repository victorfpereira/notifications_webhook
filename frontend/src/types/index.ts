export const Role = {
  USER: 'USER',
  ADMIN: 'ADMIN',
} as const;

export type Role = (typeof Role)[keyof typeof Role];

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface AuthResult {
  access_token: string;
  user: User;
}

export interface NotificationItem {
  id: string;
  notificationId: string;
  title: string;
  body: string;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationsResponse {
  items: NotificationItem[];
  total: number;
  unreadCount: number;
}

export interface NotificationSent {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  createdBy: { name: string; email: string };
  recipients: { user: { name: string; email: string } }[];
}

export interface SentResponse {
  items: NotificationSent[];
  total: number;
}
