import { api } from './api';
import type { ActivityId } from '../data/activities';
import type { WalkCourse, WalkPlan } from '../data/walks';
import type { User } from './session';
export type Page<T> = { items: T[]; page: number; hasNext: boolean };
export type Summary = { completedActivities: number; walkDemos: number; postcards: number };
export type Attempt = { id: string; exerciseId: string; answer: string; correct: boolean; scored: boolean; title: string; feedback: string; createdAt: string };
export type LatestActivity = Pick<Attempt, 'exerciseId' | 'title' | 'createdAt'>;
export type PaymentOrder = { id: string; orderName: string; amount: number; currency: string; status: 'PENDING' | 'PAID'; createdAt: string; paidAt: string | null };
export type WalkRecord = { id: string; courseId: string; durationSeconds: number; mode: 'DEMO'; createdAt: string };
export type Postcard = { id: string; title: string; message: string; theme: 'postoffice' | 'walk' | 'activities'; version: number; createdAt: string; updatedAt: string };
export const postcardImages = {
  postoffice: require('../../assets/images/story-post-office.png'),
  walk: require('../../assets/images/story-walk.png'),
  activities: require('../../assets/images/story-activities.png'),
};
export const dataService = {
  summary: () => api<Summary>('/me/summary'),
  updateProfile: (name: string) => api<User>('/me', { method: 'PUT', body: { name } }),
  submitExercise: (requestId: string, exerciseId: string, answer: string) => api<Attempt>('/activity-attempts', { method: 'POST', body: { requestId, exerciseId, answer } }),
  orders: (page = 0) => api<Page<PaymentOrder>>(`/payments/orders?page=${page}`),
  order: (id: string) => api<PaymentOrder>(`/payments/orders/${encodeURIComponent(id)}`),
  submitAnswer: (requestId: string, answer: string) => api<Attempt>('/activity-attempts', { method: 'POST', body: { requestId, exerciseId: 'picture-match-v1', answer } }),
  attempts: (page = 0) => api<Page<Attempt>>(`/activity-attempts?page=${page}`),
  latestActivityAttempts: () => api<Partial<Record<ActivityId, LatestActivity>>>('/activity-attempts/latest-by-activity'),
  courses: (plan: WalkPlan) => api<{ mode: 'DEMO'; courses: WalkCourse[] }>(`/walk-courses?minutes=${plan.minutes}&visits=${encodeURIComponent(plan.visits.join(','))}&avoids=${encodeURIComponent(plan.avoids.join(','))}`, { authenticated: false }),
  saveWalk: (requestId: string, courseId: string, durationSeconds: number) => api<WalkRecord>('/walk-records', { method: 'POST', body: { requestId, courseId, durationSeconds } }),
  walks: (page = 0) => api<Page<WalkRecord>>(`/walk-records?page=${page}`),
  postcards: (page = 0) => api<Page<Postcard>>(`/postcards?page=${page}`),
  postcard: (id: string) => api<Postcard>(`/postcards/${encodeURIComponent(id)}`),
  createPostcard: (body: Pick<Postcard, 'title' | 'message' | 'theme'>) => api<Postcard>('/postcards', { method: 'POST', body }),
  updatePostcard: (id: string, body: Pick<Postcard, 'title' | 'message' | 'theme' | 'version'>) => api<Postcard>(`/postcards/${encodeURIComponent(id)}`, { method: 'PUT', body }),
  deletePostcard: (id: string) => api<void>(`/postcards/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  plans: () => api<{ id: string; title: string; days: number; amount: number | null; currency: string; checkoutEnabled: boolean }[]>('/membership/plans', { authenticated: false }),
  membership: () => api<{ active: boolean; validUntil: string | null }>('/membership'),
};
