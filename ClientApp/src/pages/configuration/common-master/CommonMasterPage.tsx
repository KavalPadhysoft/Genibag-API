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
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState, ErrorState, TableSkeleton } from '@/components/common/States';
import { DeleteConfirmationDialog } from '@/components/dialogs/DeleteConfirmationDialog';
import { FormField, FormModal, TextInput } from '@/components/forms';
import { lovApi } from '@/api/lovApi';
import { getErrorMessage } from '@/api/axiosClient';
import type { PagedResult } from '@/types/api';
import type { LovMaster, LovMasterFormData } from '@/types/common';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

const lovSchema = yup.object({
  lov_Column: yup.string().required('LOV column is required'),
  lov_Code: yup.string().default(''),
  lov_Desc: yup.string().default(''),
  display_Text: yup.string().required('Display text is required'),
  displayOrder: yup.number().default(0),
  isActive: yup.boolean().default(true),
});

type LovFormValues = yup.InferType<typeof lovSchema>;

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

export default function CommonMasterPage() {
  const queryClient = useQueryClient();
  const [selectedMaster, setSelectedMaster] = useState<LovMaster | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 400);
  const [sortField, setSortField] = useState('DisplayOrder');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<LovMaster | null>(null);
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; item: LovMaster | null }>({ open: false, item: null });

  const isDetailView = !!selectedMaster;
  const listQueryKey = [
    isDetailView ? 'lovDetails' : 'lovMasters',
    selectedMaster?.lov_Column || '',
    page,
    pageSize,
    debouncedSearch,
    sortField,
    sortOrder,
  ] as const;

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: listQueryKey,
    queryFn: async () => {
      const response = await lovApi.getPaged({
        flag: isDetailView ? 'LDI' : 'LI',
        lovColumn: selectedMaster?.lov_Column || '',
        page,
        pageSize,
        search: debouncedSearch,
        sortField,
        sortOrder,
      });
      if (!response.isSuccess) {
        throw new Error(response.message || 'Unable to load Common Master records');
      }
      return response.data as PagedResult<LovMaster>;
    },
  });

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, pageSize, isDetailView, selectedMaster?.lov_Column]);

  const pageRows = data?.data ?? [];
  const totalRecords = data?.recordsFiltered ?? data?.recordsTotal ?? 0;
  const totalPages = totalRecords > 0 ? Math.ceil(totalRecords / pageSize) : 0;
  const startRecord = totalRecords > 0 ? (page - 1) * pageSize + 1 : 0;
  const endRecord = Math.min((page - 1) * pageSize + pageRows.length, totalRecords);
  const maxDisplaySeqNo = pageRows[0]?.maxDisplay_Seq_No ?? 1;

  useEffect(() => {
    if (totalPages > 0 && page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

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
    mutationFn: (item: LovMaster) => isDetailView ? lovApi.deleteDetail(item.lov_Column, item.lov_Code) : lovApi.deleteMaster(item.lov_Column),
    onSuccess: (response) => {
      if (response.isSuccess) {
        queryClient.invalidateQueries({ queryKey: [isDetailView ? 'lovDetails' : 'lovMasters'] });
        toast.success(response.message || `${isDetailView ? 'LOV detail' : 'LOV master'} deleted successfully`);
        setDeleteDialog({ open: false, item: null });
      } else {
        toast.error(response.message || 'Delete failed');
      }
    },
    onError: (mutationError) => toast.error(getErrorMessage(mutationError)),
  });

  const resetListState = () => {
    setPage(1);
    setSearch('');
    setSortField('DisplayOrder');
    setSortOrder('asc');
  };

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
        title={isDetailView ? `${selectedMaster.display_Text || selectedMaster.lov_Column} Details` : 'Common Master'}
        subtitle={isDetailView ? 'Manage LOV detail records' : 'Manage LOV master records'}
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
          placeholder={isDetailView ? 'Search details...' : 'Search LOV masters...'}
          value={search}
          onChange={(event) => { setSearch(event.target.value); setPage(1); }}
          sx={{ minWidth: { xs: '100%', sm: 300 } }}
          InputProps={{ startAdornment: <InputAdornment position="start"><Search /></InputAdornment> }}
        />
      </Box>

      {isLoading ? <TableSkeleton rows={5} columns={isDetailView ? 6 : 4} /> :
        error ? <ErrorState onRetry={() => refetch()} /> :
          !pageRows.length ? <EmptyState title={isDetailView ? 'No LOV details found' : 'No LOV masters found'} /> : (
            <Box sx={{ maxWidth: '100%', minWidth: 0 }}>
              <Box className="table-scroll-region">
                <table style={{ width: '100%', minWidth: isDetailView ? 860 : 720, borderCollapse: 'collapse', backgroundColor: 'white', borderRadius: 8, overflow: 'hidden' }}>
                <thead>
                  <tr>
                    <th style={{ ...tableHeaderStyle, textAlign: 'center', width: 80 }}>Sr.No</th>
                    {isDetailView ? (
                      <>
                        <th style={sortableHeaderStyle} onClick={() => handleSort('Lov_Code')}>Code<SortIcon field="Lov_Code" sortField={sortField} sortOrder={sortOrder} /></th>
                        <th style={sortableHeaderStyle} onClick={() => handleSort('Lov_Desc')}>Description<SortIcon field="Lov_Desc" sortField={sortField} sortOrder={sortOrder} /></th>
                        <th style={{ ...sortableHeaderStyle, textAlign: 'center' }} onClick={() => handleSort('DisplayOrder')}>Display Seq No<SortIcon field="DisplayOrder" sortField={sortField} sortOrder={sortOrder} /></th>
                        <th style={sortableHeaderStyle} onClick={() => handleSort('Display_Text')}>Display Text<SortIcon field="Display_Text" sortField={sortField} sortOrder={sortOrder} /></th>
                        <th style={sortableHeaderStyle} onClick={() => handleSort('IsActive')}>Status<SortIcon field="IsActive" sortField={sortField} sortOrder={sortOrder} /></th>
                      </>
                    ) : (
                      <>
                        <th style={sortableHeaderStyle} onClick={() => handleSort('Lov_Column')}>LOV Column<SortIcon field="Lov_Column" sortField={sortField} sortOrder={sortOrder} /></th>
                        <th style={sortableHeaderStyle} onClick={() => handleSort('Display_Text')}>Display Text<SortIcon field="Display_Text" sortField={sortField} sortOrder={sortOrder} /></th>
                      </>
                    )}
                    <th style={{ ...tableHeaderStyle, textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((item, index) => (
                    <tr key={`${item.lov_Column}-${item.lov_Code || item.display_Text}`}>
                      <td style={{ ...tableCellStyle, textAlign: 'center' }}>{(page - 1) * pageSize + index + 1}</td>
                      {isDetailView ? (
                        <>
                          <td style={{ ...tableCellStyle, fontWeight: 500 }}>{item.lov_Code || '-'}</td>
                          <td style={tableCellStyle}>{item.lov_Desc || '-'}</td>
                          <td style={{ ...tableCellStyle, textAlign: 'center' }}>{item.displayOrder ?? '-'}</td>
                          <td style={tableCellStyle}>{item.display_Text || '-'}</td>
                          <td style={tableCellStyle}><StatusBadge isActive={item.isActive !== false} /></td>
                        </>
                      ) : (
                        <>
                          <td style={{ ...tableCellStyle, fontWeight: 500 }}>{item.lov_Column}</td>
                          <td style={tableCellStyle}>{item.display_Text || '-'}</td>
                        </>
                      )}
                      <td style={{ ...tableCellStyle, textAlign: 'center' }}>
                        <Stack direction="row" spacing={0.5} justifyContent="center">
                          {!isDetailView && (
                            <Tooltip title="View Details">
                              <IconButton size="small" onClick={() => { setSelectedMaster(item); resetListState(); }} color="info" aria-label={`View details for ${item.display_Text || item.lov_Column}`}>
                                <Visibility fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          <Tooltip title="Edit">
                            <IconButton size="small" onClick={() => { setSelectedItem(item); setModalOpen(true); }} color="primary" aria-label={`Edit ${item.display_Text || item.lov_Column}`}>
                              <Edit fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete">
                            <IconButton size="small" onClick={() => setDeleteDialog({ open: true, item })} color="error" aria-label={`Delete ${item.display_Text || item.lov_Column}`}>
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

      <LovFormModal
        open={modalOpen}
        item={selectedItem}
        selectedMaster={selectedMaster}
        maxDisplaySeqNo={maxDisplaySeqNo}
        onClose={() => { setModalOpen(false); setSelectedItem(null); }}
        onSuccess={async () => {
          const shouldMoveToNewDetailPage = isDetailView && !selectedItem;
          setModalOpen(false);
          setSelectedItem(null);
          await queryClient.invalidateQueries({ queryKey: [isDetailView ? 'lovDetails' : 'lovMasters'] });
          if (shouldMoveToNewDetailPage) {
            setPage(Math.max(1, Math.ceil((totalRecords + 1) / pageSize)));
          } else {
            await queryClient.refetchQueries({ queryKey: listQueryKey, exact: true, type: 'active' });
          }
        }}
      />

      <DeleteConfirmationDialog
        open={deleteDialog.open}
        title={isDetailView ? 'Delete LOV Detail' : 'Delete LOV Master'}
        itemName={deleteDialog.item?.display_Text || deleteDialog.item?.lov_Desc || deleteDialog.item?.lov_Column || ''}
        onConfirm={() => deleteDialog.item && deleteMutation.mutate(deleteDialog.item)}
        onCancel={() => setDeleteDialog({ open: false, item: null })}
        isLoading={deleteMutation.isPending}
      />
    </Box>
  );
}

function LovFormModal({ open, item, selectedMaster, maxDisplaySeqNo, onClose, onSuccess }: {
  open: boolean;
  item: LovMaster | null;
  selectedMaster: LovMaster | null;
  maxDisplaySeqNo: number;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
}) {
  const isEdit = !!item;
  const isDetailMode = !!selectedMaster;
  const { register, handleSubmit, formState: { errors }, reset, watch, setValue } = useForm<LovFormValues>({
    resolver: yupResolver(lovSchema) as any,
  });

  React.useEffect(() => {
    if (!open) return;
    if (item) {
      reset({
        lov_Column: item.lov_Column,
        lov_Code: item.lov_Code || '',
        lov_Desc: item.lov_Desc || '',
        display_Text: item.display_Text || '',
        displayOrder: item.displayOrder || 0,
        isActive: item.isActive !== false,
      });
    } else {
      reset({
        lov_Column: selectedMaster?.lov_Column || '',
        lov_Code: '',
        lov_Desc: '',
        display_Text: selectedMaster?.display_Text || '',
        displayOrder: maxDisplaySeqNo,
        isActive: true,
      });
    }
  }, [open, item, selectedMaster, maxDisplaySeqNo, reset]);

  const saveMutation = useMutation({
    mutationFn: (data: LovMasterFormData) => isDetailMode ? lovApi.saveDetail(data) : lovApi.saveMaster({ ...data, lov_Code: '', lov_Desc: '' }),
    onSuccess: async (response) => {
      if (response.isSuccess) {
        toast.success(response.message || `${isDetailMode ? 'LOV detail' : 'LOV master'} ${isEdit ? 'updated' : 'created'} successfully`);
        await onSuccess();
      } else {
        toast.error(response.message || 'Save failed');
      }
    },
    onError: (mutationError) => toast.error(getErrorMessage(mutationError)),
  });

  const onSubmit = (data: LovFormValues) => {
    const lovColumn = isDetailMode
      ? selectedMaster?.lov_Column || item?.lov_Column || data.lov_Column
      : data.lov_Column;
    const displayText = isDetailMode
      ? selectedMaster?.display_Text || item?.display_Text || data.display_Text
      : data.display_Text;

    saveMutation.mutate({
      lov_Column: lovColumn,
      lov_Code: isDetailMode && isEdit ? item?.lov_Code || data.lov_Code || '' : data.lov_Code || '',
      lov_Desc: data.lov_Desc || '',
      display_Text: displayText,
      displayOrder: data.displayOrder || 0,
      isActive: data.isActive,
    });
  };

  return (
    <FormModal
      open={open}
      title={isEdit ? `Edit ${isDetailMode ? 'LOV Detail' : 'LOV Master'}` : `Add ${isDetailMode ? 'LOV Detail' : 'LOV Master'}`}
      onClose={saveMutation.isPending ? () => {} : onClose}
      maxWidth="sm"
      onSubmit={handleSubmit(onSubmit)}
      isSubmitting={saveMutation.isPending}
    >
      <input type="hidden" {...register('lov_Code')} />

      <TextInput
        id="lov-column"
        label="LOV Column"
        required
        placeholder="Enter LOV column"
        error={errors.lov_Column?.message}
        fieldProps={{
          ...register('lov_Column'),
          disabled: isDetailMode || isEdit || saveMutation.isPending,
        }}
      />

      <TextInput
        id="display-text"
        label="Display Text"
        required
        placeholder="Enter display text"
        error={errors.display_Text?.message}
        fieldProps={{
          ...register('display_Text'),
          disabled: isDetailMode || saveMutation.isPending,
        }}
      />

      {isDetailMode && (
        <>
          <TextInput
            id="display-order"
            label="Display Seq No"
            type="number"
            placeholder="Enter sequence number"
            error={errors.displayOrder?.message}
            inputProps={{ min: 0 }}
            fieldProps={{
              ...register('displayOrder'),
              disabled: saveMutation.isPending,
            }}
          />
          <TextInput
            id="lov-description"
            label="Description"
            fullWidth
            multiline
            rows={4}
            placeholder="Enter description"
            error={errors.lov_Desc?.message}
            fieldProps={{
              ...register('lov_Desc'),
              disabled: saveMutation.isPending,
            }}
          />
        </>
      )}

      <FormField id="lov-active" label="Status" fullWidth>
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
          sx={{
            m: 0,
            minHeight: 44,
            '& .MuiFormControlLabel-label': {
              fontWeight: 500,
              color: 'text.primary',
            },
          }}
        />
      </FormField>
    </FormModal>
  );
}
