import type { SessionUser } from '@/store/app-store';

export function getAccountName(user: SessionUser | null): string {
  return user?.name?.trim() || user?.email?.split('@')[0] || 'GridX member';
}

export function getAccountInitials(name: string | null | undefined): string {
  const parts = name?.trim().split(/\s+/).filter(Boolean) ?? [];
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0]?.slice(0, 2).toUpperCase() ?? '';
  return `${parts[0]?.[0] ?? ''}${parts[parts.length - 1]?.[0] ?? ''}`.toUpperCase();
}

export function getMemberSince(createdAt: string | undefined): string | undefined {
  if (!createdAt) return undefined;

  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return undefined;

  return new Intl.DateTimeFormat('en', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}
