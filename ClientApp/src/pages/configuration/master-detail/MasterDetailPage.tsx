import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  FormControl,
  FormControlLabel,
  IconButton,
  InputAdornment,
  MenuItem,
  Select,
  Stack,
  Switch,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  Add,
  ArrowBack,
  ArrowDownward,
  ArrowUpward,
  Delete,
  Edit,
  FirstPage,
  LastPage,
  ChevronLeft,
  ChevronRight,
  Search,
  Visibility,
} from '@mui/icons-material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import toast from 'react-hot-toast';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState, ErrorState, TableSkeleton } from '@/components/common/States';
import { DeleteConfirmationDialog } from '@/components/dialogs/DeleteConfirmationDialog';
import { FormField, FormModal, TextInput } from '@/components/forms';
import { getErrorMessage } from '@/api/axiosClient';
import type { ApiResponse, PagedResult } from '@/types/api';

type BaseMasterItem = {
  id: number;
  parent_Id: number;
  isActive: boolean;
  isDeleted?: boolean;
};

type MasterDetailConfig<T extends BaseMasterItem> = {
  queryKey: string;
  title: string;
  subtitle: string;
  masterLabel: string;
  detailLabel: string;
  masterSearchPlaceholder: string;
  detailSearchPlaceholder: string;
  valueField: keyof T & string;
  defaultSortField: keyof T & string;
  getAll: (params: { page: number; pageSize: number; search?: string; sortField?: string; sortOrder?: 'asc' | 'desc' }) => Promise<ApiResponse<PagedResult<T>>>;
  getChildren: (parentId: number, params: { page: number; pageSize: number; search?: string; sortField?: string; sortOrder?: 'asc' | 'desc' }) => Promise<ApiResponse<PagedResult<T>>>;
  save: (data: Partial<T>) => Promise<ApiResponse<number>>;
  remove: (id: number, flag: string) => Promise<ApiResponse<number>>;
};

type FormValues = {
  id: number;
  parent_Id: number;
  value: string;
  isActive: boolean;
};

const formSchema = yup.object({
  id: yup.number().default(0),
  parent_Id: yup.number().default(0),
  value: yup.string().trim().required('Name is required'),
  isActive: yup.boolean().default(true),
});

const tableHeaderStyle: React.CSSProperties = {
  padding: '12px 16px',
  borderBottom: '2px solid #e0e0e0',
  fontWeight: 600,
  fontSize: '0.875rem',
  background: '#f8f9fa',
  whiteSpace: 'nowrap',
};

const tableCellStyle: React.CSSProperties = {
  padding: '12px 16px',
  fontSize: '0.875rem',
  borderBottom: '1px solid #f0f0f0',
  whiteSpace: 'nowrap',
};

const sortableHeaderStyle: React.CSSProperties = {
  ...tableHeaderStyle,
  cursor: 'pointer',
  userSelect: 'none',
};

function SortIcon({ field, sortField, sortOrder }: { field: string; sortField: string; sortOrder: 'asc' | 'desc' }) {
  if (field !== sortField) return null;
  return sortOrder === 'asc'
    ? <ArrowUpward sx={{ fontSize: 16, ml: 0.5, verticalAlign: 'middle' }} />
    : <ArrowDownward sx={{ fontSize: 16, ml: 0.5, verticalAlign: 'middle' }} />;
}

function useDebounce(value: string, delay: number) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

function getItemText<T extends BaseMasterItem>(item: T, valueField: keyof T & string) {
  const value = item[valueField];
  return typeof value === 'string' ? value : String(value ?? '');
}

export function MasterDetailPage<T extends BaseMasterItem>({ config }: { config: MasterDetailConfig<T> }) {
  const queryClient = useQueryClient();
  const [selectedMaster, setSelectedMaster] = useState<T | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 400);
  const [sortField, setSortField] = useState<string>(config.defaultSortField);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<T | null>(null);
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; item: T | null }>({ open: false, item: null });

  const isDetailView = !!selectedMaster;
  const currentTitle = isDetailView ? `${getItemText(selectedMaster, config.valueField)} ${config.detailLabel}` : config.title;
  const listQueryKey = [
    config.queryKey,
    isDetailView ? 'details' : 'masters',
    selectedMaster?.id || 0,
    page,
    pageSize,
    debouncedSearch,
    sortField,
    sortOrder,
  ] as const;

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: listQueryKey,
    queryFn: async () => {
      const response = isDetailView
        ? await config.getChildren(selectedMaster.id, { page, pageSize, search: debouncedSearch, sortField, sortOrder })
        : await config.getAll({ page, pageSize, search: debouncedSearch, sortField, sortOrder });
      if (!response.isSuccess) {
        throw new Error(response.message || `Unable to load ${isDetailView ? config.detailLabel : config.masterLabel} records`);
      }
      return response.data;
    },
  });

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, pageSize, isDetailView, selectedMaster?.id]);

  const pageRows = data?.data ?? [];
  const totalRecords = data?.recordsFiltered ?? data?.recordsTotal ?? 0;
  const totalPages = totalRecords > 0 ? Math.ceil(totalRecords / pageSize) : 0;
  const startRecord = totalRecords > 0 ? (page - 1) * pageSize + 1 : 0;
  const endRecord = Math.min((page - 1) * pageSize + pageRows.length, totalRecords);

  useEffect(() => {
    if (totalPages > 0 && page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const resetListState = () => {
    setPage(1);
    setSearch('');
    setSortField(config.defaultSortField);
    setSortOrder('asc');
  };

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortOrder((current) => current === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
    setPage(1);
  };

  const deleteMutation = useMutation({
    mutationFn: (item: T) => config.remove(item.id, isDetailView ? 'SUB' : 'MAIN'),
    onSuccess: async (response) => {
      if (response.isSuccess) {
        toast.success(response.message || `${isDetailView ? config.detailLabel : config.masterLabel} deleted successfully`);
        setDeleteDialog({ open: false, item: null });
        const nextPage = pageRows.length === 1 && page > 1 ? page - 1 : page;
        if (nextPage !== page) {
          setPage(nextPage);
        }
        await queryClient.invalidateQueries({ queryKey: [config.queryKey] });
        await queryClient.refetchQueries({ queryKey: listQueryKey, exact: true, type: 'active' });
      } else {
        toast.error(response.message || 'Delete failed');
      }
    },
    onError: (mutationError) => toast.error(getErrorMessage(mutationError)),
  });

  const renderPageNumbers = () => {
    if (totalPages <= 0) return null;
    const pages: (number | string)[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else if (page <= 3) {
      pages.push(1, 2, 3, 4, '...', totalPages);
    } else if (page >= totalPages - 2) {
      pages.push(1, '...');
      for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1, '...', page - 1, page, page + 1, '...', totalPages);
    }

    return pages.map((p, index) => typeof p === 'string' ? (
      <Typography key={`dots-${index}`} variant="body2" sx={{ px: 0.5, color: 'text.secondary' }}>...</Typography>
    ) : (
      <Button key={p} size="small" variant={p === page ? 'contained' : 'text'} onClick={() => setPage(p)} sx={{ minWidth: 32, height: 32, borderRadius: 1 }}>
        {p}
      </Button>
    ));
  };

  return (
    <Box sx={{ maxWidth: '100%', overflowX: 'hidden' }}>
      <PageHeader
        title={currentTitle}
        subtitle={isDetailView ? `Manage ${config.detailLabel.toLowerCase()} records` : config.subtitle}
        actions={
          <Stack direction="row" spacing={1}>
            {isDetailView && (
              <Button variant="outlined" startIcon={<ArrowBack />} onClick={() => { setSelectedMaster(null); resetListState(); }} sx={{ borderRadius: '12px', textTransform: 'none', fontWeight: 600 }}>
                Back
              </Button>
            )}
            <Button variant="contained" startIcon={<Add />} onClick={() => { setSelectedItem(null); setModalOpen(true); }} sx={{ borderRadius: '12px', textTransform: 'none', fontWeight: 600 }}>
              Add New
            </Button>
          </Stack>
        }
      />

      <Box sx={{ mb: 2 }}>
        <TextField
          size="small"
          placeholder={isDetailView ? config.detailSearchPlaceholder : config.masterSearchPlaceholder}
          value={search}
          onChange={(event) => { setSearch(event.target.value); setPage(1); }}
          sx={{ minWidth: { xs: '100%', sm: 300 } }}
          InputProps={{ startAdornment: <InputAdornment position="start"><Search /></InputAdornment> }}
        />
      </Box>

      {isLoading ? <TableSkeleton rows={5} columns={5} /> :
        error ? <ErrorState onRetry={() => refetch()} /> :
          !pageRows.length ? <EmptyState title={`No ${isDetailView ? config.detailLabel : config.masterLabel} found`} /> : (
            <Box sx={{ maxWidth: '100%', minWidth: 0 }}>
              <Box className="table-scroll-region">
                <table style={{ width: '100%', minWidth: 720, borderCollapse: 'collapse', backgroundColor: 'white', borderRadius: 8, overflow: 'hidden' }}>
                <thead>
                  <tr>
                    <th style={{ ...tableHeaderStyle, textAlign: 'center', width: 80 }}>Sr.No</th>
                    <th style={sortableHeaderStyle} onClick={() => handleSort(config.valueField)}>
                      {isDetailView ? config.detailLabel : config.masterLabel}<SortIcon field={config.valueField} sortField={sortField} sortOrder={sortOrder} />
                    </th>
                    <th style={sortableHeaderStyle} onClick={() => handleSort('isActive')}>
                      Status<SortIcon field="isActive" sortField={sortField} sortOrder={sortOrder} />
                    </th>
                    <th style={{ ...tableHeaderStyle, textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((item, index) => (
                    <tr key={item.id}>
                      <td style={{ ...tableCellStyle, textAlign: 'center' }}>{(page - 1) * pageSize + index + 1}</td>
                      <td style={{ ...tableCellStyle, fontWeight: 500 }}>{getItemText(item, config.valueField) || '-'}</td>
                      <td style={tableCellStyle}><StatusBadge isActive={item.isActive !== false} /></td>
                      <td style={{ ...tableCellStyle, textAlign: 'center' }}>
                        <Stack direction="row" spacing={0.5} justifyContent="center">
                          {!isDetailView && (
                            <Tooltip title={`View ${config.detailLabel}`}>
                              <IconButton size="small" onClick={() => { setSelectedMaster(item); resetListState(); }} color="info" aria-label={`View ${config.detailLabel} for ${getItemText(item, config.valueField)}`}>
                                <Visibility fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          <Tooltip title="Edit">
                            <IconButton size="small" onClick={() => { setSelectedItem(item); setModalOpen(true); }} color="primary" aria-label={`Edit ${getItemText(item, config.valueField)}`}>
                              <Edit fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete">
                            <IconButton size="small" onClick={() => setDeleteDialog({ open: true, item })} color="error" aria-label={`Delete ${getItemText(item, config.valueField)}`}>
                              <Delete fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </td>
                    </tr>
                  ))}
                </tbody>
                </table>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2, px: 1, flexWrap: 'wrap', gap: 1.5 }}>
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                  <Typography variant="body2" color="text.secondary">
                    Showing {startRecord} to {endRecord} of {totalRecords} records
                  </Typography>
                  <FormControl size="small" sx={{ minWidth: 86 }}>
                    <Select value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }} variant="outlined" sx={{ fontSize: '0.875rem' }} aria-label="Rows per page">
                      {[5, 10, 25, 50].map((size) => <MenuItem key={size} value={size}>{size}</MenuItem>)}
                    </Select>
                  </FormControl>
                </Stack>
                <Stack direction="row" spacing={0.5} alignItems="center" flexWrap="wrap">
                  <IconButton size="small" disabled={page <= 1} onClick={() => setPage(1)} aria-label="First page"><FirstPage fontSize="small" /></IconButton>
                  <IconButton size="small" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} aria-label="Previous page"><ChevronLeft fontSize="small" /></IconButton>
                  {renderPageNumbers()}
                  <IconButton size="small" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} aria-label="Next page"><ChevronRight fontSize="small" /></IconButton>
                  <IconButton size="small" disabled={page >= totalPages} onClick={() => setPage(totalPages)} aria-label="Last page"><LastPage fontSize="small" /></IconButton>
                </Stack>
              </Box>
            </Box>
          )}

      <MasterDetailFormModal
        open={modalOpen}
        item={selectedItem}
        selectedMaster={selectedMaster}
        config={config}
        onClose={() => { setModalOpen(false); setSelectedItem(null); }}
        onSuccess={async () => {
          setModalOpen(false);
          setSelectedItem(null);
          await queryClient.invalidateQueries({ queryKey: [config.queryKey] });
          await queryClient.refetchQueries({ queryKey: listQueryKey, exact: true, type: 'active' });
        }}
      />

      <DeleteConfirmationDialog
        open={deleteDialog.open}
        title={`Delete ${isDetailView ? config.detailLabel : config.masterLabel}`}
        itemName={deleteDialog.item ? getItemText(deleteDialog.item, config.valueField) : ''}
        onConfirm={() => deleteDialog.item && deleteMutation.mutate(deleteDialog.item)}
        onCancel={() => setDeleteDialog({ open: false, item: null })}
        isLoading={deleteMutation.isPending}
      />
    </Box>
  );
}

function MasterDetailFormModal<T extends BaseMasterItem>({
  open,
  item,
  selectedMaster,
  config,
  onClose,
  onSuccess,
}: {
  open: boolean;
  item: T | null;
  selectedMaster: T | null;
  config: MasterDetailConfig<T>;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
}) {
  const isEdit = !!item;
  const isDetailMode = !!selectedMaster;
  const activeLabel = isDetailMode ? config.detailLabel : config.masterLabel;
  const { register, handleSubmit, formState: { errors }, reset, watch, setValue } = useForm<FormValues>({
    resolver: yupResolver(formSchema) as any,
    defaultValues: { id: 0, parent_Id: 0, value: '', isActive: true },
  });

  useEffect(() => {
    if (!open) return;
    reset({
      id: item?.id || 0,
      parent_Id: isDetailMode ? selectedMaster?.id || 0 : 0,
      value: item ? getItemText(item, config.valueField) : '',
      isActive: item?.isActive !== false,
    });
  }, [open, item, selectedMaster, isDetailMode, config.valueField, reset]);

  const saveMutation = useMutation({
    mutationFn: (values: FormValues) => {
      const payload = {
        id: values.id || 0,
        parent_Id: values.parent_Id || 0,
        [config.valueField]: values.value,
        isActive: values.isActive,
      } as Partial<T>;
      return config.save(payload);
    },
    onSuccess: async (response) => {
      if (response.isSuccess) {
        toast.success(response.message || `${activeLabel} ${isEdit ? 'updated' : 'created'} successfully`);
        await onSuccess();
      } else {
        toast.error(response.message || 'Save failed');
      }
    },
    onError: (mutationError) => toast.error(getErrorMessage(mutationError)),
  });

  return (
    <FormModal
      open={open}
      title={`${isEdit ? 'Edit' : 'Add'} ${activeLabel}`}
      onClose={saveMutation.isPending ? () => {} : onClose}
      maxWidth="sm"
      onSubmit={handleSubmit((values) => saveMutation.mutate(values))}
      isSubmitting={saveMutation.isPending}
    >
      <input type="hidden" {...register('id')} />
      <input type="hidden" {...register('parent_Id')} />
      <TextInput
        id="master-detail-name"
        label={activeLabel}
        required
        fullWidth
        placeholder={`Enter ${activeLabel.toLowerCase()}`}
        error={errors.value?.message}
        fieldProps={{
          ...register('value'),
          disabled: saveMutation.isPending,
        }}
      />
      <FormField id="master-detail-active" label="Status" fullWidth>
        <FormControlLabel
          control={
            <Switch
              checked={watch('isActive') !== false}
              onChange={(event) => setValue('isActive', event.target.checked, { shouldDirty: true })}
              disabled={saveMutation.isPending}
              color="primary"
              inputProps={{ 'aria-label': 'Active status' }}
            />
          }
          label={watch('isActive') !== false ? 'Active' : 'Inactive'}
          sx={{ m: 0, minHeight: 44, '& .MuiFormControlLabel-label': { fontWeight: 500, color: 'text.primary' } }}
        />
      </FormField>
    </FormModal>
  );
}
