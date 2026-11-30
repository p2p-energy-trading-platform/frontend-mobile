import type { IconName } from '@/shared/components/ui/Icon';

export type ReadinessStatus = 'success' | 'info' | 'warning';

export type ReadinessItem = {
  title: string;
  status: string;
  hint: string;
  icon: IconName;
  tone: ReadinessStatus;
};

export type ProfileDetail = {
  label: string;
  value: string;
  locked?: boolean;
  action?: 'Change' | 'Edit';
};
