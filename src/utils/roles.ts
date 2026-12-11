import type { UserRole } from '@/data/types';

/** Moderatori e admin vedono lo scudo "To review" e possono approvare o rifiutare. */
export function canReview(role: UserRole | null | undefined): boolean {
  return role === 'moderator' || role === 'admin';
}

/** Le news le pubblicano solo moderatori e admin, senza approvazione. */
export function canPostNews(role: UserRole | null | undefined): boolean {
  return role === 'moderator' || role === 'admin';
}
