export type Role = 'admin' | 'staff' | 'dentist';

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
}

export interface Patient {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  document_id: string | null;
  birth_date: string | null;
  gender: 'female' | 'male' | 'other' | null;
  address: string | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  medical_conditions: string | null;
  allergies: string | null;
  notes: string | null;
  last_visit_at: string | null;
  status: 'active' | 'inactive' | null;
}

export interface Dentist {
  id: number;
  user_id: number | null;
  name: string;
  email: string | null;
  phone: string | null;
  specialty: string;
  license_number: string;
  working_schedule: Record<string, string[]> | null;
  active: boolean;
}

export interface Appointment {
  id: number;
  scheduled_at: string;
  duration_minutes: number;
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'missed';
  reason: string;
  notes: string | null;
  patient?: Patient | null;
  dentist?: Dentist | null;
  treatment?: { id: number; name: string; status: string } | null;
}

export interface Treatment {
  id: number;
  name: string;
  category: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  estimated_cost: string | number | null;
  actual_cost: string | number | null;
  starts_at: string | null;
  completed_at: string | null;
  notes: string | null;
  patient?: Patient | null;
  dentist?: Dentist | null;
}

export interface Payment {
  id: number;
  amount: string | number;
  payment_method: string;
  status: 'pending' | 'paid' | 'cancelled';
  paid_at: string | null;
  reference: string | null;
  notes: string | null;
  patient?: Patient | null;
  appointment?: { id: number; scheduled_at: string; status: string } | null;
  treatment?: { id: number; name: string; status: string } | null;
}

export interface MedicalRecord {
  id: number;
  recorded_at: string;
  diagnosis: string;
  clinical_notes: string | null;
  prescription: string | null;
  attachments: Array<{ name: string; type?: string }> | null;
  patient?: Patient | null;
  dentist?: Dentist | null;
  appointment?: Appointment | null;
  treatment?: Treatment | null;
}

export interface PaginationMeta {
  current_page: number;
  from: number | null;
  last_page: number;
  links: Array<{ url: string | null; label: string; active: boolean }>;
  path: string;
  per_page: number;
  to: number | null;
  total: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta?: PaginationMeta;
}

export interface DashboardSummary {
  stats: Array<{ label: string; value: number | string }>;
  today_schedule: Appointment[];
  recent_patients: Array<Pick<Patient, 'id' | 'name' | 'phone' | 'last_visit_at'>>;
  recent_appointments: Appointment[];
  recent_treatments: Treatment[];
  recent_payments: Payment[];
}

export interface ReportsOverview {
  appointments_by_month: Array<{ month: string; total: number | string }>;
  patient_statistics: { total: number; active: number };
  payment_statistics: { paid: number; pending: number; cancelled: number; revenue_total: number };
  payments_by_month: Array<{ month: string; total: number | string }>;
  treatment_statistics: { pending: number; in_progress: number; completed: number; cancelled: number };
  treatment_popularity: Array<{ name: string; total: number | string }>;
  dentist_productivity: Array<{ id: number; name: string; specialty: string; active: boolean; completed_appointments_count: number; treatments_count: number }>;
  appointment_statistics: { scheduled: number; confirmed: number; completed: number; cancelled: number; missed: number };
}

export interface ApiError {
  status?: number;
  message: string;
  errors?: Record<string, string[]>;
}