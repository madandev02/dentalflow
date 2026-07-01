import { useEffect, useMemo, useState, type Dispatch, type SetStateAction } from 'react';
import { useSearchParams } from 'react-router-dom';
import { resourceConfigs, type LookupKey, type ResourceField, type ResourceKey } from '../data/resourceConfigs';
import { api } from '../lib/api';
import { formatCurrency, formatDate, formatDateTime, formatRelativeDate, formatStatusLabel } from '../lib/format';
import type { PaginatedResponse } from '../types/api';
import { useToast } from '../contexts/ToastContext';
import { Badge, Button, Card, EmptyState, Modal, ProgressBar, SelectField, SkeletonBlock, StatCard, SwitchField, TextareaField, TextField } from './ui';

type RecordData = Record<string, unknown>;

interface ResourcePageProps {
  resourceKey: ResourceKey;
}

type SortDirection = 'asc' | 'desc';

function normalize(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value.toLowerCase();
  if (typeof value === 'number' || typeof value === 'boolean') return String(value).toLowerCase();
  if (Array.isArray(value)) return value.map(normalize).join(' ');
  if (typeof value === 'object') return Object.values(value as Record<string, unknown>).map(normalize).join(' ');
  return String(value).toLowerCase();
}

function toInputDateTime(value: unknown): string {
  if (!value) return '';
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function toInputDate(value: unknown): string {
  if (!value) return '';
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatLookupOption(item: RecordData, key: LookupKey): string {
  const config = resourceConfigs[key];
  return config.lookupLabel(item);
}

function parseFieldValue(field: ResourceField, value: string): unknown {
  if (field.type === 'number') {
    if (value.trim() === '') return null;
    return Number(value);
  }

  if (field.type === 'switch') {
    return value === 'true';
  }

  if (field.type === 'json') {
    if (value.trim() === '') return null;
    return JSON.parse(value);
  }

  if (value.trim() === '') {
    return null;
  }

  return field.name.endsWith('_id') ? Number(value) : value;
}

export function ResourcePage({ resourceKey }: ResourcePageProps): JSX.Element {
  const config = resourceConfigs[resourceKey];
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [rows, setRows] = useState<RecordData[]>([]);
  const [lookups, setLookups] = useState<Record<string, RecordData[]>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState(config.defaultSort);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [formValues, setFormValues] = useState<Record<string, string>>({});

  const selectedItem = useMemo(() => rows.find((item) => Number(item.id) === editingId) ?? null, [editingId, rows]);

  const lookupFields = useMemo(() => config.fields.filter((field) => field.lookup), [config.fields]);

  const openCreate = (): void => {
    setEditingId(null);
    setFormErrors({});
    setFormValues(getInitialFormValues(config.fields));
    setModalOpen(true);
  };

  const openEdit = (item: RecordData): void => {
    setEditingId(Number(item.id));
    setFormErrors({});
    setFormValues(getInitialFormValues(config.fields, item));
    setModalOpen(true);
  };

  const loadData = async (): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      const [resourceResponse, ...lookupResponses] = await Promise.all([
        api.get<PaginatedResponse<RecordData>>(config.endpoint, {
          params: { per_page: 1000, sort: config.defaultSort },
        }),
        ...lookupFields.map((field) => api.get<PaginatedResponse<RecordData>>(resourceConfigs[field.lookup as LookupKey].endpoint, { params: { per_page: 1000, sort: resourceConfigs[field.lookup as LookupKey].defaultSort } })),
      ]);

      setRows(resourceResponse.data.data ?? []);

      const lookupEntries = lookupFields.map((field, index) => [field.lookup as string, lookupResponses[index].data.data ?? []] as const);
      setLookups(Object.fromEntries(lookupEntries));
    } catch (loadError) {
      const message = loadError instanceof Error ? loadError.message : 'Unable to load records.';
      setError(message);
      toast.error('Failed to load data', message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, [resourceKey]);

  useEffect(() => {
    if (searchParams.get('mode') === 'create') {
      openCreate();
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    const focus = searchParams.get('focus');
    if (!focus || rows.length === 0) return;

    const item = rows.find((row) => String(row.id) === focus);
    if (item) {
      openEdit(item);
      setSearchParams({}, { replace: true });
    }
  }, [rows, searchParams, setSearchParams]);

  const filteredRows = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();
    const entries = Object.entries(filters).filter(([, value]) => value !== 'all' && value !== '');

    const output = rows.filter((item) => {
      const searchable = config.searchFields.map((field) => normalize(item[field])).join(' ');
      const matchesSearch = searchTerm === '' || searchable.includes(searchTerm) || normalize(item).includes(searchTerm);
      const matchesFilters = entries.every(([fieldName, value]) => {
        const fieldValue = item[fieldName];
        if (typeof fieldValue === 'boolean') {
          return String(fieldValue) === value;
        }
        return normalize(fieldValue) === value.toLowerCase();
      });

      return matchesSearch && matchesFilters;
    });

    const sorted = [...output].sort((left, right) => {
      const sortKey = sort.replace('-', '');
      const direction: SortDirection = sort.startsWith('-') ? 'desc' : 'asc';
      const leftValue = left[sortKey];
      const rightValue = right[sortKey];

      if (leftValue === rightValue) return 0;

      const leftComparable = normalize(leftValue);
      const rightComparable = normalize(rightValue);
      const comparison = leftComparable.localeCompare(rightComparable, 'en', { numeric: true });

      return direction === 'asc' ? comparison : -comparison;
    });

    return sorted;
  }, [config.searchFields, filters, rows, search, sort]);

  const pageSize = 8;
  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visibleRows = filteredRows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  useEffect(() => {
    setPage(1);
  }, [search, filters, sort, resourceKey]);

  const statusSummary = useMemo(() => {
    const primaryField = config.fields.find((field) => field.name === 'status');
    if (!primaryField) return null;
    const counts = filteredRows.reduce<Record<string, number>>((accumulator, item) => {
      const value = String(item.status ?? 'unknown');
      accumulator[value] = (accumulator[value] ?? 0) + 1;
      return accumulator;
    }, {});
    return Object.entries(counts).map(([label, value]) => ({ label, value }));
  }, [config.fields, filteredRows]);

  const submitForm = async (): Promise<void> => {
    setSaving(true);
    setFormErrors({});

    try {
      const payload = config.fields.reduce<Record<string, unknown>>((accumulator, field) => {
        const rawValue = formValues[field.name] ?? '';
        const parsed = parseFieldValue(field, rawValue);
        if (parsed !== null && parsed !== undefined) {
          accumulator[field.name] = parsed;
        }
        return accumulator;
      }, {});

      if (editingId) {
        await api.put(`${config.endpoint}/${editingId}`, payload);
        toast.success(`${config.title} updated`, 'Changes were saved successfully.');
      } else {
        await api.post(config.endpoint, payload);
        toast.success(`${config.title} created`, 'New record saved successfully.');
      }

      setModalOpen(false);
      await loadData();
    } catch (saveError) {
      const apiError = saveError as { message?: string; errors?: Record<string, string[]> };
      if (apiError.errors) {
        const flattened = Object.fromEntries(Object.entries(apiError.errors).map(([key, values]) => [key, values[0] ?? 'Invalid value']));
        setFormErrors(flattened);
      }
      toast.error('Could not save record', apiError.message ?? 'Please review the form fields.');
    } finally {
      setSaving(false);
    }
  };

  const deleteRecord = async (item: RecordData): Promise<void> => {
    const confirmed = window.confirm(`Delete this ${config.title.slice(0, -1).toLowerCase()}? This action cannot be undone.`);
    if (!confirmed) return;

    await api.delete(`${config.endpoint}/${item.id}`);
    toast.success('Record deleted', `${config.title.slice(0, -1)} removed from the clinic database.`);
    await loadData();
  };

  const helperCount = rows.length;
  const visibleCount = filteredRows.length;
  const hasFilters = Object.values(filters).some((value) => value && value !== 'all');

  return (
    <div className="space-y-6">
      <div className="grid gap-4 xl:grid-cols-[1.4fr_0.8fr]">
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(20,184,166,0.18),_transparent_32%),radial-gradient(circle_at_bottom_left,_rgba(139,92,246,0.18),_transparent_28%)]" />
          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs uppercase tracking-[0.28em] text-slate-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                {config.title}
              </div>
              <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white">{config.title}</h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">{config.description}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button variant="secondary" onClick={() => void loadData()} leadingIcon="spark">
                Refresh
              </Button>
              <Button onClick={openCreate} leadingIcon="plus">
                New {config.title.slice(0, -1)}
              </Button>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-2 gap-4">
          <StatCard label="Total records" value={helperCount} icon={config.icon} tone="violet" />
          <StatCard label="Visible rows" value={visibleCount} icon="chart" tone="emerald" />
        </div>
      </div>

      {statusSummary ? (
        <Card>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {statusSummary.map((entry) => (
              <ProgressBar key={entry.label} label={entry.label} value={entry.value} max={Math.max(...statusSummary.map((item) => item.value), 1)} />
            ))}
          </div>
        </Card>
      ) : null}

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-white/8 pb-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">Records</h2>
            <p className="mt-1 text-sm text-slate-400">Sticky header, search, filters, and inline actions are enabled.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,18rem)_repeat(auto-fit,minmax(11rem,1fr))]">
            <TextField label="Search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={`Search ${config.title.toLowerCase()}`} />
            {config.filters.map((filter) => (
              <SelectField key={filter.key} label={filter.label} value={filters[filter.key] ?? 'all'} onChange={(event) => setFilters((current) => ({ ...current, [filter.key]: event.target.value }))}>
                <option value="all">All</option>
                {filter.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </SelectField>
            ))}
          </div>
        </div>

        <div className="mt-5 overflow-hidden rounded-[1.5rem] border border-white/8">
          <div className="overflow-x-auto df-scrollbar">
            <table className="min-w-full border-collapse text-left">
              <thead className="sticky top-0 z-10 bg-[rgba(9,12,21,0.96)] backdrop-blur-xl">
                <tr>
                  {config.columns.map((column) => (
                    <th key={column.key} className="px-4 py-4 text-xs font-semibold uppercase tracking-[0.22em] text-slate-400" style={{ width: column.width }}>
                      {column.sortable ? (
                        <button className="flex items-center gap-2 transition hover:text-white" onClick={() => setSort((current) => (current.replace('-', '') === column.key && !current.startsWith('-') ? `-${column.key}` : column.key))}>
                          {column.label}
                          <span className="text-[10px] text-slate-500">{sort.replace('-', '') === column.key ? (sort.startsWith('-') ? 'DESC' : 'ASC') : ''}</span>
                        </button>
                      ) : (
                        column.label
                      )}
                    </th>
                  ))}
                  <th className="px-4 py-4 text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array.from({ length: 6 }).map((_, rowIndex) => (
                    <tr key={rowIndex} className="border-t border-white/6">
                      {config.columns.map((column) => (
                        <td key={column.key} className="px-4 py-4"><SkeletonBlock className="h-5 w-full" /></td>
                      ))}
                      <td className="px-4 py-4"><SkeletonBlock className="h-9 w-20" /></td>
                    </tr>
                  ))
                ) : error ? (
                  <tr>
                    <td colSpan={config.columns.length + 1} className="px-4 py-10">
                      <EmptyState title="Unable to load records" description={error} action={<Button onClick={() => void loadData()}>Try again</Button>} />
                    </td>
                  </tr>
                ) : visibleRows.length === 0 ? (
                  <tr>
                    <td colSpan={config.columns.length + 1} className="px-4 py-10">
                      <EmptyState
                        title={`No ${config.title.toLowerCase()} found`}
                        description={hasFilters || search ? 'Try clearing filters or changing the search term.' : `Start by creating the first ${config.title.toLowerCase().slice(0, -1)} record.`}
                        action={<Button onClick={openCreate} leadingIcon="plus">Create record</Button>}
                      />
                    </td>
                  </tr>
                ) : (
                  visibleRows.map((item) => (
                    <tr key={item.id as string | number} className="border-t border-white/6 transition hover:bg-white/4">
                      {config.columns.map((column) => (
                        <td key={column.key} className="px-4 py-4 text-sm text-slate-200" onDoubleClick={() => openEdit(item)}>
                          {renderCell(column.render(item), item, column.key)}
                        </td>
                      ))}
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-2">
                          <Button variant="secondary" size="sm" onClick={() => openEdit(item)}>
                            Edit
                          </Button>
                          <Button variant="danger" size="sm" onClick={() => void deleteRecord(item)}>
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 border-t border-white/8 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-400">
            Showing <span className="text-slate-200">{visibleRows.length}</span> of <span className="text-slate-200">{filteredRows.length}</span> filtered records.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" disabled={currentPage <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>
              Previous
            </Button>
            <Badge tone="accent">Page {currentPage} of {totalPages}</Badge>
            <Button variant="secondary" size="sm" disabled={currentPage >= totalPages} onClick={() => setPage((current) => Math.min(totalPages, current + 1))}>
              Next
            </Button>
          </div>
        </div>
      </Card>

      <Modal
        open={modalOpen}
        title={editingId ? `Edit ${config.title.slice(0, -1)}` : `Create ${config.title.slice(0, -1)}`}
        description={editingId ? `Update the selected ${config.title.slice(0, -1).toLowerCase()} record.` : `Add a new ${config.title.slice(0, -1).toLowerCase()} record to the clinic database.`}
        onClose={() => setModalOpen(false)}
        actions={(
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => void submitForm()} disabled={saving}>
              {saving ? 'Saving...' : 'Save record'}
            </Button>
          </>
        )}
      >
        <div className="grid gap-4 md:grid-cols-2">
          {config.fields.map((field) => renderField(field, formValues, setFormValues, lookups, formErrors, config, selectedItem))}
        </div>
      </Modal>
    </div>
  );
}

function renderCell(value: string, item: RecordData, key: string): JSX.Element {
  if (key === 'status') {
    const tone = String(value).includes('active') || String(value).includes('paid') || String(value).includes('completed') ? 'success' : String(value).includes('pending') || String(value).includes('scheduled') ? 'warning' : String(value).includes('cancelled') || String(value).includes('missed') ? 'danger' : 'neutral';
    return <Badge tone={tone}>{value}</Badge>;
  }

  if (key === 'active') {
    return <Badge tone={value === 'Active' ? 'success' : 'neutral'}>{value}</Badge>;
  }

  return <span className="text-slate-200">{value || '—'}</span>;
}

function getInitialFormValues(fields: ResourceField[], item?: RecordData): Record<string, string> {
  return fields.reduce<Record<string, string>>((accumulator, field) => {
    const rawValue = item ? item[field.name] : undefined;

    if (field.type === 'switch') {
      accumulator[field.name] = String(Boolean(rawValue));
      return accumulator;
    }

    if (field.type === 'datetime-local') {
      accumulator[field.name] = rawValue ? toInputDateTime(rawValue) : '';
      return accumulator;
    }

    if (field.type === 'date') {
      accumulator[field.name] = rawValue ? toInputDate(rawValue) : '';
      return accumulator;
    }

    if (field.type === 'json' && rawValue) {
      accumulator[field.name] = JSON.stringify(rawValue, null, 2);
      return accumulator;
    }

    accumulator[field.name] = rawValue === null || rawValue === undefined ? '' : String(rawValue);
    return accumulator;
  }, {});
}

function renderField(field: ResourceField, values: Record<string, string>, setValues: Dispatch<SetStateAction<Record<string, string>>>, lookups: Record<string, RecordData[]>, errors: Record<string, string>, config: { fields: ResourceField[] }, selectedItem: RecordData | null): JSX.Element {
  const error = errors[field.name];
  const value = values[field.name] ?? '';

  if (field.type === 'textarea' || field.type === 'json') {
    return (
      <div key={field.name} className="md:col-span-2">
        <TextareaField label={field.label} value={value} error={error} helperText={field.helperText} required={field.required} onChange={(event) => setValues((current) => ({ ...current, [field.name]: event.target.value }))} placeholder={field.placeholder} />
      </div>
    );
  }

  if (field.type === 'select') {
    const options = field.lookup ? (lookups[field.lookup] ?? []).map((item) => ({ value: String(item.id), label: formatLookupOption(item, field.lookup as LookupKey) })) : field.options ?? [];
    return (
      <SelectField key={field.name} label={field.label} value={value} error={error} helperText={field.helperText} required={field.required} onChange={(event) => setValues((current) => ({ ...current, [field.name]: event.target.value }))}>
        <option value="">Select one</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </SelectField>
    );
  }

  if (field.type === 'switch') {
    return (
      <div key={field.name} className="md:col-span-2">
        <SwitchField label={field.label} checked={value === 'true'} helperText={field.helperText} onChange={(checked) => setValues((current) => ({ ...current, [field.name]: String(checked) }))} />
      </div>
    );
  }

  return (
    <TextField
      key={field.name}
      label={field.label}
      type={field.type}
      value={value}
      error={error}
      helperText={field.helperText}
      required={field.required}
      placeholder={field.placeholder}
      onChange={(event) => setValues((current) => ({ ...current, [field.name]: event.target.value }))}
    />
  );
}
