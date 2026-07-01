import type { Role } from '../types/api';

export interface NavigationItem {
  label: string;
  path: string;
  icon: string;
  roles: Role[];
}

export const navigationItems: NavigationItem[] = [
  { label: 'Dashboard', path: '/dashboard', icon: 'dashboard', roles: ['admin', 'staff', 'dentist'] },
  { label: 'Patients', path: '/patients', icon: 'patients', roles: ['admin', 'staff', 'dentist'] },
  { label: 'Dentists', path: '/dentists', icon: 'dentists', roles: ['admin', 'staff'] },
  { label: 'Appointments', path: '/appointments', icon: 'appointments', roles: ['admin', 'staff', 'dentist'] },
  { label: 'Treatments', path: '/treatments', icon: 'treatments', roles: ['admin', 'staff', 'dentist'] },
  { label: 'Medical Records', path: '/medical-records', icon: 'records', roles: ['admin', 'staff', 'dentist'] },
  { label: 'Payments', path: '/payments', icon: 'payments', roles: ['admin', 'staff'] },
  { label: 'Reports', path: '/reports', icon: 'reports', roles: ['admin', 'staff', 'dentist'] },
  { label: 'Notifications', path: '/notifications', icon: 'notifications', roles: ['admin', 'staff', 'dentist'] },
  { label: 'Settings', path: '/settings', icon: 'settings', roles: ['admin', 'staff', 'dentist'] },
];

export const quickActions = [
  { label: 'New appointment', path: '/appointments?mode=create', icon: 'calendar-plus' },
  { label: 'Add patient', path: '/patients?mode=create', icon: 'user-plus' },
  { label: 'Record payment', path: '/payments?mode=create', icon: 'receipt' },
  { label: 'Open reports', path: '/reports', icon: 'chart' },
];