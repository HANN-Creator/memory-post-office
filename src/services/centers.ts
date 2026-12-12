import { api } from './api';

export type Center = { id: string; name: string };
export type CenterPerson = { id: string; name: string; phone: string | null; username: string | null; role: 'MEMBER' | 'CENTER_ADMIN' };
export type QuestionStats = { exerciseId: string; questionNumber: number; correct: number; incorrect: number };
export type QuestionOutcome = { requestId: string; exerciseId: string; questionNumber: number; correct: boolean };

export const centerService = {
  centers: () => api<Center[]>('/centers'),
  people: (id: string) => api<CenterPerson[]>('/centers/' + id + '/people'),
  statistics(centerId: string | null, memberId: string | null) {
    const params = new URLSearchParams();
    if (centerId) params.set('centerId', centerId);
    if (memberId) params.set('memberId', memberId);
    const query = params.toString();
    return api<QuestionStats[]>('/centers/statistics' + (query ? '?' + query : ''));
  },
  createCenter: (name: string) => api<Center>('/centers', { method: 'POST', body: { name } }),
  registerMember: (id: string, name: string, phone: string) => api<CenterPerson>('/centers/' + id + '/members', { method: 'POST', body: { name, phone } }),
  createAdmin: (id: string, name: string, username: string, password: string) =>
    api<CenterPerson>('/centers/' + id + '/admins', { method: 'POST', body: { name, username, password } }),
  recordOutcome: (outcome: QuestionOutcome) => api<void>('/question-outcomes', { method: 'POST', body: outcome }),
};
