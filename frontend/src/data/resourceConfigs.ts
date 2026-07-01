import type { Appointment, Dentist, MedicalRecord, Payment, Patient, Treatment } from '../types/api';
import { formatCurrency, formatDate, formatDateTime, formatStatusLabel } from '../lib/format';

export type ResourceKey = 'patients' | 'dentists' | 'appointments' | 'treatments' | 'medical-records' | 'payments';
export type LookupKey = ResourceKey;

type FieldType = 'text' | 'email' | 'tel' | 'date' | 'datetime-local' | 'number' | 'textarea' | 'select' | 'switch' | 'json';

export interface ResourceField {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  placeholder?: string;
  helperText?: string;
  options?: Array<{ label: string; value: string }>;
  lookup?: LookupKey;
}

export interface ResourceColumn<T> {
  key: string;
  label: string;
  sortable?: boolean;
  width?: string;
  render: (item: T) => string;
}

export interface ResourceFilter {
  key: string;
  label: string;
  options: Array<{ label: string; value: string }>;
}

export interface ResourceConfig<T> {
  key: ResourceKey;
  path: string;
  title: string;
  description: string;
  icon: string;
  endpoint: string;
  searchFields: string[];
  defaultSort: string;
  columns: Array<ResourceColumn<T>>;
  fields: ResourceField[];
  filters: ResourceFilter[];
  roles: Array<'admin' | 'staff' | 'dentist'>;
  lookupLabel: (item: unknown) => string;
}

const appointmentStatuses = ['scheduled', 'confirmed', 'completed', 'cancelled', 'missed'];
const treatmentStatuses = ['pending', 'in_progress', 'completed', 'cancelled'];
const paymentStatuses = ['pending', 'paid', 'cancelled'];
const patientStatuses = ['active', 'inactive'];
const genderStatuses = ['female', 'male', 'other'];

function displayName(value: unknown): string {
  if (value && typeof value === 'object' && 'name' in value && typeof (value as { name: unknown }).name === 'string') {
    return (value as { name: string }).name;
  }

  if (value && typeof value === 'object' && 'id' in value) {
    return `Item #${String((value as { id: unknown }).id)}`;
  }

  return 'Record';
}

export const resourceConfigs: Record<ResourceKey, ResourceConfig<any>> = {
  patients: {
    key: 'patients',
    path: '/patients',
    title: 'Patients',
    description: 'Manage patient profiles, contacts, and clinical notes.',
    icon: 'patients',
    endpoint: '/patients',
    searchFields: ['name', 'email', 'phone', 'document_id', 'notes'],
    defaultSort: 'name',
    columns: [
      { key: 'name', label: 'Patient', sortable: true, render: (item: Patient) => item.name },
      { key: 'contact', label: 'Contact', render: (item: Patient) => item.phone ?? item.email ?? 'Not provided' },
      { key: 'status', label: 'Status', render: (item: Patient) => item.status ?? 'inactive' },
      { key: 'last_visit_at', label: 'Last visit', sortable: true, render: (item: Patient) => formatDate(item.last_visit_at) },
    ],
    fields: [
      { name: 'name', label: 'Full name', type: 'text', required: true, placeholder: 'Mariana Costa' },
      { name: 'email', label: 'Email', type: 'email', placeholder: 'mariana@example.com' },
      { name: 'phone', label: 'Phone', type: 'tel', placeholder: '+1 555 0201' },
      { name: 'document_id', label: 'Document ID', type: 'text', placeholder: 'P-12001' },
      { name: 'birth_date', label: 'Birth date', type: 'date' },
      { name: 'gender', label: 'Gender', type: 'select', options: genderStatuses.map((value) => ({ value, label: formatStatusLabel(value) })) },
      { name: 'address', label: 'Address', type: 'text' },
      { name: 'emergency_contact_name', label: 'Emergency contact name', type: 'text' },
      { name: 'emergency_contact_phone', label: 'Emergency contact phone', type: 'tel' },
      { name: 'medical_conditions', label: 'Medical conditions', type: 'textarea' },
      { name: 'allergies', label: 'Allergies', type: 'textarea' },
      { name: 'notes', label: 'Clinical notes', type: 'textarea' },
      { name: 'last_visit_at', label: 'Last visit', type: 'datetime-local' },
      { name: 'status', label: 'Status', type: 'select', options: patientStatuses.map((value) => ({ value, label: formatStatusLabel(value) })) },
    ],
    filters: [
      { key: 'status', label: 'Status', options: patientStatuses.map((value) => ({ value, label: formatStatusLabel(value) })) },
      { key: 'gender', label: 'Gender', options: genderStatuses.map((value) => ({ value, label: formatStatusLabel(value) })) },
    ],
    roles: ['admin', 'staff', 'dentist'],
    lookupLabel: displayName,
  },
  dentists: {
    key: 'dentists',
    path: '/dentists',
    title: 'Dentists',
    description: 'Track provider profiles, specialties, and schedules.',
    icon: 'dentists',
    endpoint: '/dentists',
    searchFields: ['name', 'email', 'phone', 'specialty', 'license_number'],
    defaultSort: 'name',
    columns: [
      { key: 'name', label: 'Dentist', sortable: true, render: (item: Dentist) => item.name },
      { key: 'specialty', label: 'Specialty', sortable: true, render: (item: Dentist) => item.specialty },
      { key: 'phone', label: 'Phone', render: (item: Dentist) => item.phone ?? 'Not provided' },
      { key: 'active', label: 'Status', render: (item: Dentist) => (item.active ? 'Active' : 'Inactive') },
    ],
    fields: [
      { name: 'name', label: 'Full name', type: 'text', required: true },
      { name: 'email', label: 'Email', type: 'email' },
      { name: 'phone', label: 'Phone', type: 'tel' },
      { name: 'specialty', label: 'Specialty', type: 'text', required: true, placeholder: 'Orthodontics' },
      { name: 'license_number', label: 'License number', type: 'text', required: true, placeholder: 'DENT-AB12CD34' },
      { name: 'working_schedule', label: 'Working schedule', type: 'json', helperText: 'JSON map by weekday, for example {"monday": ["09:00", "17:00"]}.' },
      { name: 'active', label: 'Active', type: 'switch' },
    ],
    filters: [{ key: 'active', label: 'Availability', options: [{ value: 'true', label: 'Active' }, { value: 'false', label: 'Inactive' }] }],
    roles: ['admin', 'staff'],
    lookupLabel: displayName,
  },
  appointments: {
    key: 'appointments',
    path: '/appointments',
    title: 'Appointments',
    description: 'Schedule, move, and track clinical visits.',
    icon: 'appointments',
    endpoint: '/appointments',
    searchFields: ['reason', 'notes', 'status'],
    defaultSort: '-scheduled_at',
    columns: [
      { key: 'scheduled_at', label: 'Scheduled', sortable: true, render: (item: Appointment) => formatDateTime(item.scheduled_at) },
      { key: 'patient', label: 'Patient', render: (item: Appointment) => item.patient?.name ?? 'Unknown patient' },
      { key: 'dentist', label: 'Dentist', render: (item: Appointment) => item.dentist?.name ?? 'Unknown dentist' },
      { key: 'status', label: 'Status', render: (item: Appointment) => item.status },
    ],
    fields: [
      { name: 'patient_id', label: 'Patient', type: 'select', required: true, lookup: 'patients' },
      { name: 'dentist_id', label: 'Dentist', type: 'select', required: true, lookup: 'dentists' },
      { name: 'treatment_id', label: 'Treatment', type: 'select', lookup: 'treatments' },
      { name: 'scheduled_at', label: 'Scheduled at', type: 'datetime-local', required: true },
      { name: 'duration_minutes', label: 'Duration (minutes)', type: 'number', required: true },
      { name: 'status', label: 'Status', type: 'select', options: appointmentStatuses.map((value) => ({ value, label: formatStatusLabel(value) })) },
      { name: 'reason', label: 'Reason', type: 'text', required: true },
      { name: 'notes', label: 'Notes', type: 'textarea' },
      { name: 'checked_in_at', label: 'Checked in at', type: 'datetime-local' },
      { name: 'completed_at', label: 'Completed at', type: 'datetime-local' },
    ],
    filters: [{ key: 'status', label: 'Status', options: appointmentStatuses.map((value) => ({ value, label: formatStatusLabel(value) })) }],
    roles: ['admin', 'staff', 'dentist'],
    lookupLabel: (item: unknown) => {
      const appointment = item as Appointment;
      return `${appointment.patient?.name ?? 'Appointment'} • ${formatDateTime(appointment.scheduled_at)}`;
    },
  },
  treatments: {
    key: 'treatments',
    path: '/treatments',
    title: 'Treatments',
    description: 'Track treatment plans, status, and costs.',
    icon: 'treatments',
    endpoint: '/treatments',
    searchFields: ['name', 'category', 'notes', 'status'],
    defaultSort: '-created_at',
    columns: [
      { key: 'name', label: 'Treatment', sortable: true, render: (item: Treatment) => item.name },
      { key: 'patient', label: 'Patient', render: (item: Treatment) => item.patient?.name ?? 'Unknown patient' },
      { key: 'status', label: 'Status', render: (item: Treatment) => item.status },
      { key: 'estimated_cost', label: 'Estimate', sortable: true, render: (item: Treatment) => formatCurrency(item.estimated_cost) },
    ],
    fields: [
      { name: 'patient_id', label: 'Patient', type: 'select', required: true, lookup: 'patients' },
      { name: 'dentist_id', label: 'Dentist', type: 'select', required: true, lookup: 'dentists' },
      { name: 'name', label: 'Treatment name', type: 'text', required: true },
      { name: 'category', label: 'Category', type: 'text', required: true },
      { name: 'status', label: 'Status', type: 'select', options: treatmentStatuses.map((value) => ({ value, label: formatStatusLabel(value) })) },
      { name: 'estimated_cost', label: 'Estimated cost', type: 'number' },
      { name: 'actual_cost', label: 'Actual cost', type: 'number' },
      { name: 'starts_at', label: 'Starts at', type: 'datetime-local' },
      { name: 'completed_at', label: 'Completed at', type: 'datetime-local' },
      { name: 'notes', label: 'Notes', type: 'textarea' },
    ],
    filters: [{ key: 'status', label: 'Status', options: treatmentStatuses.map((value) => ({ value, label: formatStatusLabel(value) })) }],
    roles: ['admin', 'staff', 'dentist'],
    lookupLabel: (item: unknown) => {
      const treatment = item as Treatment;
      return `${treatment.name} • ${treatment.patient?.name ?? 'Patient'}`;
    },
  },
  'medical-records': {
    key: 'medical-records',
    path: '/medical-records',
    title: 'Medical Records',
    description: 'Store clinical history, notes, prescriptions, and attachments.',
    icon: 'records',
    endpoint: '/medical-records',
    searchFields: ['diagnosis', 'clinical_notes', 'prescription'],
    defaultSort: '-recorded_at',
    columns: [
      { key: 'recorded_at', label: 'Recorded', sortable: true, render: (item: MedicalRecord) => formatDateTime(item.recorded_at) },
      { key: 'patient', label: 'Patient', render: (item: MedicalRecord) => item.patient?.name ?? 'Unknown patient' },
      { key: 'dentist', label: 'Dentist', render: (item: MedicalRecord) => item.dentist?.name ?? 'Unknown dentist' },
      { key: 'diagnosis', label: 'Diagnosis', render: (item: MedicalRecord) => item.diagnosis },
    ],
    fields: [
      { name: 'patient_id', label: 'Patient', type: 'select', required: true, lookup: 'patients' },
      { name: 'appointment_id', label: 'Appointment', type: 'select', lookup: 'appointments' },
      { name: 'treatment_id', label: 'Treatment', type: 'select', lookup: 'treatments' },
      { name: 'dentist_id', label: 'Dentist', type: 'select', lookup: 'dentists' },
      { name: 'recorded_at', label: 'Recorded at', type: 'datetime-local', required: true },
      { name: 'diagnosis', label: 'Diagnosis', type: 'textarea', required: true },
      { name: 'clinical_notes', label: 'Clinical notes', type: 'textarea' },
      { name: 'prescription', label: 'Prescription', type: 'textarea' },
      { name: 'attachments', label: 'Attachments (JSON)', type: 'json' },
    ],
    filters: [],
    roles: ['admin', 'staff', 'dentist'],
    lookupLabel: (item: unknown) => {
      const record = item as MedicalRecord;
      return `${record.patient?.name ?? 'Record'} • ${formatDateTime(record.recorded_at)}`;
    },
  },
  payments: {
    key: 'payments',
    path: '/payments',
    title: 'Payments',
    description: 'Register payments, statuses, and revenue history.',
    icon: 'payments',
    endpoint: '/payments',
    searchFields: ['payment_method', 'reference', 'status', 'notes'],
    defaultSort: '-paid_at',
    columns: [
      { key: 'paid_at', label: 'Paid at', sortable: true, render: (item: Payment) => formatDateTime(item.paid_at) },
      { key: 'patient', label: 'Patient', render: (item: Payment) => item.patient?.name ?? 'Unknown patient' },
      { key: 'amount', label: 'Amount', sortable: true, render: (item: Payment) => formatCurrency(item.amount) },
      { key: 'status', label: 'Status', render: (item: Payment) => item.status },
    ],
    fields: [
      { name: 'patient_id', label: 'Patient', type: 'select', required: true, lookup: 'patients' },
      { name: 'appointment_id', label: 'Appointment', type: 'select', lookup: 'appointments' },
      { name: 'treatment_id', label: 'Treatment', type: 'select', lookup: 'treatments' },
      { name: 'amount', label: 'Amount', type: 'number', required: true },
      { name: 'payment_method', label: 'Payment method', type: 'text', required: true, placeholder: 'Card, cash, bank transfer' },
      { name: 'status', label: 'Status', type: 'select', options: paymentStatuses.map((value) => ({ value, label: formatStatusLabel(value) })) },
      { name: 'paid_at', label: 'Paid at', type: 'datetime-local' },
      { name: 'reference', label: 'Reference', type: 'text' },
      { name: 'notes', label: 'Notes', type: 'textarea' },
    ],
    filters: [
      { key: 'status', label: 'Status', options: paymentStatuses.map((value) => ({ value, label: formatStatusLabel(value) })) },
      { key: 'payment_method', label: 'Method', options: [{ value: 'cash', label: 'Cash' }, { value: 'card', label: 'Card' }, { value: 'bank_transfer', label: 'Bank transfer' }] },
    ],
    roles: ['admin', 'staff'],
    lookupLabel: (item: unknown) => {
      const payment = item as Payment;
      return `${payment.patient?.name ?? 'Payment'} • ${formatCurrency(payment.amount)}`;
    },
  },
};

export function getLookupValue(item: Record<string, unknown>, configKey: LookupKey): string {
  const config = resourceConfigs[configKey];

  if (configKey === 'appointments') {
    const appointment = item as unknown as Appointment;
    return `${appointment.patient?.name ?? 'Appointment'} • ${formatDateTime(appointment.scheduled_at)}`;
  }

  if (configKey === 'payments') {
    const payment = item as unknown as Payment;
    return `${payment.patient?.name ?? 'Payment'} • ${formatCurrency(payment.amount)}`;
  }

  if (configKey === 'treatments') {
    const treatment = item as unknown as Treatment;
    return `${treatment.name} • ${treatment.patient?.name ?? 'Patient'}`;
  }

  if (configKey === 'medical-records') {
    const record = item as unknown as MedicalRecord;
    return `${record.patient?.name ?? 'Record'} • ${formatDateTime(record.recorded_at)}`;
  }

  return config.lookupLabel(item);
}