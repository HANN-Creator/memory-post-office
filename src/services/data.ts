import { api } from './api';
import type { ActivityId } from '../data/activities';
import type { User } from './session';
export type Page<T> = { items: T[]; page: number; hasNext: boolean };
export type Summary = { completedActivities: number };
export type Attempt = { id: string; exerciseId: string; answer: string; correct: boolean; scored: boolean; title: string; feedback: string; createdAt: string };
export type LatestActivity = Pick<Attempt, 'exerciseId' | 'title' | 'createdAt'>;
export type PaymentOrder = { id: string; orderName: string; amount: number; currency: string; status: 'PENDING' | 'PAID'; createdAt: string; paidAt: string | null };
export const dataService = {
  summary: () => api<Summary>('/me/summary'),
  updateProfile: (name: string) => api<User>('/me', { method: 'PUT', body: { name } }),
  submitExercise: (requestId: string, exerciseId: string, answer: string, completedAt?: string) =>
    api<Attempt>('/activity-attempts', { method: 'POST', body: { requestId, exerciseId, answer, completedAt } }),
  orders: (page = 0) => api<Page<PaymentOrder>>(`/payments/orders?page=${page}`),
  order: (id: string) => api<PaymentOrder>(`/payments/orders/${encodeURIComponent(id)}`),
  submitAnswer: (requestId: string, answer: string) => api<Attempt>('/activity-attempts', { method: 'POST', body: { requestId, exerciseId: 'picture-match-v1', answer } }),
  attempts: (page = 0, size = 20) => api<Page<Attempt>>(`/activity-attempts?page=${page}&size=${size}`),
  latestActivityAttempts: () => api<Partial<Record<ActivityId, LatestActivity>>>('/activity-attempts/latest-by-activity'),
  plans: () => api<{ id: string; title: string; days: number; amount: number | null; currency: string; checkoutEnabled: boolean }[]>('/membership/plans', { authenticated: false }),
  membership: () => api<{ active: boolean; validUntil: string | null }>('/membership'),
};
