import { LucideIcon } from 'lucide-react';
import { UserRole } from './auth';

export interface NavItem {
  id: string;
  label: string;
  path: string;
  icon: LucideIcon;
  badge?: string | number;
  badgeColor?: string;
  allowedRoles?: UserRole[];
  part?: 1 | 2 | 3;
}

