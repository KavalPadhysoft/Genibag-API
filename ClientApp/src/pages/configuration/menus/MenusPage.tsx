import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  Box,
  Button,
  IconButton,
  Tooltip,
  Stack,
  TextField,
  InputAdornment,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Search,
  ArrowUpward,
  ArrowDownward,
  FirstPage,
  LastPage,
  ChevronLeft,
  ChevronRight,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState, ErrorState, TableSkeleton } from '@/components/common/States';
import { DeleteConfirmationDialog } from '@/components/dialogs/DeleteConfirmationDialog';
import { FormField, FormModal, SelectDropdown, TextInput } from '@/components/forms';
import { menuApi } from '@/api/menuApi';
import { dropdownApi } from '@/api/masterApi';
import { getErrorMessage } from '@/api/axiosClient';
import type { Menu, MenuFormData } from '@/types/menu';
import type { PagedResult } from '@/types/api';
import toast from 'react-hot-toast';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useAsyncSelect } from '@/components/common/SearchableSelect';

const menuSchema = yup.object({
  id: yup.number().default(0),
  name: yup.string().required('Menu name is required'),
  parentId: yup.number().default(0),
  area: yup.string().default(''),
  controller: yup.string().default(''),
  url: yup.string().default(''),
  icon: yup.string().default(''),
  displayOrder: yup.number().transform((val, orig) => (orig === '' || orig === undefined ? 0 : val)).default(0),
  isSuperAdmin: yup.boolean().default(false),
  isAdmin: yup.boolean().default(false),
  isActive: yup.boolean().default(true),
});

type MenuFormValues = yup.InferType<typeof menuSchema>;

const tableHeaderStyle: React.CSSProperties = {
  padding: '12px 16px',
  borderBottom: '2px solid #e0e0e0',
  fontWeight: 600,
  fontSize: '0.875rem',
  background: '#f8f9fa',
  whiteSpace: 'nowrap',
  userSelect: 'none',
};

const tableCellStyle: React.CSSProperties = {
  padding: '12px 16px',
  fontSize: '0.875rem',
  borderBottom: '1px solid #f0f0f0',
};

const sortableHeaderStyle: React.CSSProperties = {
  ...tableHeaderStyle,
  cursor: 'pointer',
};

function SortIcon({ field, sortField, sortOrder }: { field: string; sortField: string; sortOrder: 'asc' | 'desc' }) {
  if (field !== sortField) return null;
  return sortOrder === 'asc' ? (
    <ArrowUpward sx={{ fontSize: 16, ml: 0.5, verticalAlign: 'middle' }} />
  ) : (
    <ArrowDownward sx={{ fontSize: 16, ml: 0.5, verticalAlign: 'middle' }} />
  );
}

function useDebounce(value: string, delay: number) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debouncedValue;
}

export default function MenusPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 400);
  const [sortField, setSortField] = useState('displayOrder');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedMenu, setSelectedMenu] = useState<Menu | null>(null);
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; menu: Menu | null }>({ open: false, menu: null });
  const listQueryKey = ['menus', page, pageSize, debouncedSearch, sortField, sortOrder] as const;

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, pageSize]);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: listQueryKey,
    queryFn: async () => {
      const response = await menuApi.getAll({ page, pageSize, search: debouncedSearch, sortField, sortOrder });
      return response.data as PagedResult<Menu>;
    },
  });

  const parentMenuDropdown = useAsyncSelect(
    useCallback(() => dropdownApi.getMenuList(), []),
    useCallback((item: any) => ({ label: item.name, value: item.id }), []),
  );

  const deleteMutation = useMutation({
    mutationFn: (id: number) => menuApi.delete(id),
    onSuccess: (response) => {
      if (!response.isSuccess) {
        toast.error(response.message || 'Delete failed');
        return;
      }
      queryClient.invalidateQueries({ queryKey: ['menus'] });
      toast.success(response.message || 'Menu deleted successfully');
      setDeleteDialog({ open: false, menu: null });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const totalRecords = data?.recordsFiltered ?? data?.recordsTotal ?? 0;
  const totalPages = totalRecords > 0 ? Math.ceil(totalRecords / pageSize) : 0;
  const startRecord = totalRecords > 0 ? (page - 1) * pageSize + 1 : 0;
  const endRecord = data ? Math.min((page - 1) * pageSize + data.data.length, totalRecords) : 0;

  const renderPageNumbers = () => {
    if (totalPages <= 0) return null;
    const pages: (number | string)[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (page <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPages);
      } else if (page >= totalPages - 2) {
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push('...');
        for (let i = page - 1; i <= page + 1; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPages);
      }
    }

    return pages.map((p, idx) =>
      typeof p === 'string' ? (
        <Typography key={`dots-${idx}`} variant="body2" sx={{ px: 0.5, color: 'text.secondary' }}>...</Typography>
      ) : (
        <Button
          key={p}
          variant={p === page ? 'contained' : 'text'}
          size="small"
          onClick={() => setPage(p)}
          sx={{ minWidth: 32, height: 32, borderRadius: 1 }}
        >
          {p}
        </Button>
      ),
    );
  };

  return (
    <Box>
      <PageHeader
        title="Menus"
        subtitle="Manage application menus"
        actions={
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => { setSelectedMenu(null); setModalOpen(true); }}
            sx={{ borderRadius: '12px', textTransform: 'none', fontWeight: 600 }}
          >
            Add New
          </Button>
        }
      />

      <Box sx={{ mb: 2 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
          <TextField
            size="small"
            placeholder="Search menus..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ minWidth: 300 }}
            InputProps={{
              startAdornment: <InputAdornment position="start"><Search /></InputAdornment>,
              endAdornment: search ? (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => setSearch('')} aria-label="Clear search">
                    <Typography variant="caption" sx={{ cursor: 'pointer' }}>&times;</Typography>
                  </IconButton>
                </InputAdornment>
              ) : null,
            }}
          />
        </Stack>
      </Box>

      {isLoading ? (
        <TableSkeleton rows={5} columns={7} />
      ) : error ? (
        <ErrorState onRetry={() => refetch()} />
      ) : !data?.data?.length ? (
        <EmptyState
          title="No menus found"
          action={
            <Button variant="contained" startIcon={<Add />} onClick={() => { setSelectedMenu(null); setModalOpen(true); }} sx={{ borderRadius: '12px', textTransform: 'none', fontWeight: 600 }}>
              Add New
            </Button>
          }
        />
      ) : (
        <Box sx={{ maxWidth: '100%', minWidth: 0 }}>
          <Box className="table-scroll-region">
            <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', borderRadius: 8, overflow: 'hidden' }}>
            <thead>
              <tr>
                <th style={{ ...tableHeaderStyle, textAlign: 'center', width: 80 }}>Sr.No</th>
                <th
                  style={sortField === 'name' ? sortableHeaderStyle : tableHeaderStyle}
                  onClick={() => handleSort('name')}
                >
                  Name<SortIcon field="name" sortField={sortField} sortOrder={sortOrder} />
                </th>
                <th style={tableHeaderStyle}>Parent</th>
                <th style={tableHeaderStyle}>URL</th>
                <th style={tableHeaderStyle}>Icon</th>
                <th
                  style={sortField === 'displayOrder' ? sortableHeaderStyle : tableHeaderStyle}
                  onClick={() => handleSort('displayOrder')}
                >
                  Order<SortIcon field="displayOrder" sortField={sortField} sortOrder={sortOrder} />
                </th>
                <th
                  style={sortField === 'isActive' ? sortableHeaderStyle : tableHeaderStyle}
                  onClick={() => handleSort('isActive')}
                >
                  Status<SortIcon field="isActive" sortField={sortField} sortOrder={sortOrder} />
                </th>
                <th style={{ ...tableHeaderStyle, textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.data.map((menu, index) => (
                <tr key={menu.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={{ ...tableCellStyle, textAlign: 'center' }}>{(page - 1) * pageSize + index + 1}</td>
                  <td style={{ ...tableCellStyle, fontWeight: 500 }}>{menu.name}</td>
                  <td style={tableCellStyle}>{menu.parent_Menu_Name || 'Root'}</td>
                  <td style={tableCellStyle}>{menu.url || '-'}</td>
                  <td style={tableCellStyle}>{menu.icon || '-'}</td>
                  <td style={{ ...tableCellStyle, textAlign: 'center' }}>{menu.displayOrder}</td>
                  <td style={tableCellStyle}><StatusBadge isActive={menu.isActive} /></td>
                  <td style={{ ...tableCellStyle, textAlign: 'center' }}>
                    <Stack direction="row" spacing={0.5} justifyContent="center">
                      <Tooltip title="Edit">
                        <IconButton
                          size="small"
                          onClick={() => { setSelectedMenu(menu); setModalOpen(true); }}
                          color="primary"
                          aria-label={`Edit ${menu.name}`}
                        >
                          <Edit fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton
                          size="small"
                          onClick={() => setDeleteDialog({ open: true, menu })}
                          color="error"
                          aria-label={`Delete ${menu.name}`}
                        >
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

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2, px: 1, flexWrap: 'wrap', gap: 1 }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography variant="body2" color="text.secondary">
                Showing {startRecord} to {endRecord} of {totalRecords} menus
              </Typography>
              <FormControl size="small" sx={{ minWidth: 80 }}>
                <Select
                  value={pageSize}
                  onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
                  variant="outlined"
                  sx={{ fontSize: '0.875rem' }}
                >
                  {[5, 10, 25, 50].map((size) => (
                    <MenuItem key={size} value={size}>{size}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>

            <Stack direction="row" spacing={0.5} alignItems="center">
              <IconButton size="small" disabled={page <= 1} onClick={() => setPage(1)} aria-label="First page">
                <FirstPage fontSize="small" />
              </IconButton>
              <IconButton size="small" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} aria-label="Previous page">
                <ChevronLeft fontSize="small" />
              </IconButton>
              {renderPageNumbers()}
              <IconButton size="small" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} aria-label="Next page">
                <ChevronRight fontSize="small" />
              </IconButton>
              <IconButton size="small" disabled={page >= totalPages} onClick={() => setPage(totalPages)} aria-label="Last page">
                <LastPage fontSize="small" />
              </IconButton>
            </Stack>
          </Box>
        </Box>
      )}

      <MenuFormModal
        open={modalOpen}
        menu={selectedMenu}
        onClose={() => { setModalOpen(false); setSelectedMenu(null); }}
        onSuccess={async () => {
          setModalOpen(false);
          setSelectedMenu(null);
          await queryClient.invalidateQueries({ queryKey: listQueryKey, exact: true });
          await queryClient.refetchQueries({ queryKey: listQueryKey, exact: true, type: 'active' });
        }}
        parentMenuDropdown={parentMenuDropdown}
      />

      <DeleteConfirmationDialog
        open={deleteDialog.open}
        title="Delete Menu"
        itemName={deleteDialog.menu?.name || ''}
        onConfirm={() => deleteDialog.menu && deleteMutation.mutate(deleteDialog.menu.id)}
        onCancel={() => setDeleteDialog({ open: false, menu: null })}
        isLoading={deleteMutation.isPending}
      />
    </Box>
  );
}

function MenuFormModal({
  open,
  menu,
  onClose,
  onSuccess,
  parentMenuDropdown,
}: {
  open: boolean;
  menu: Menu | null;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
  parentMenuDropdown: ReturnType<typeof useAsyncSelect>;
}) {
  const isEdit = !!menu;

  const { register, handleSubmit, formState: { errors }, reset, watch, setValue, control } = useForm<MenuFormValues>({
    resolver: yupResolver(menuSchema) as any,
  });

  useEffect(() => {
    if (open) {
      parentMenuDropdown.load();
      if (menu) {
        reset({
          id: menu.id,
          name: menu.name,
          parentId: menu.parentId || 0,
          area: menu.area || '',
          controller: menu.controller || '',
          url: menu.url || '',
          icon: menu.icon || '',
          displayOrder: menu.displayOrder || 0,
          isSuperAdmin: menu.isSuperAdmin,
          isAdmin: menu.isAdmin,
          isActive: menu.isActive,
        });
      } else {
        reset({ id: 0, name: '', parentId: 0, area: '', controller: '', url: '', icon: '', displayOrder: 0, isSuperAdmin: false, isAdmin: false, isActive: true });
      }
    }
  }, [open, menu]);

  const saveMutation = useMutation({
    mutationFn: (data: MenuFormData) => menuApi.add(data),
    onSuccess: async (response) => {
      if (!response.isSuccess) {
        toast.error(response.message || 'Save failed');
        return;
      }
      toast.success(response.message || `Menu ${isEdit ? 'updated' : 'created'} successfully`);
      await onSuccess();
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const onSubmit = (data: any) => {
    saveMutation.mutate({
      id: data.id || 0,
      name: data.name,
      parentId: data.parentId || 0,
      area: data.area || '',
      controller: data.controller || '',
      url: data.url || '',
      icon: data.icon || '',
      displayOrder: data.displayOrder || 0,
      isSuperAdmin: data.isSuperAdmin || false,
      isAdmin: data.isAdmin || false,
      isActive: data.isActive,
    });
  };

  const parentOptions = parentMenuDropdown.options.filter((o) => o.value !== menu?.id);

  return (
    <FormModal
      open={open}
      title={isEdit ? 'Edit Menu' : 'Add Menu'}
      onClose={saveMutation.isPending ? () => {} : onClose}
      onSubmit={handleSubmit(onSubmit)}
      isSubmitting={saveMutation.isPending}
    >
      <TextInput id="menu-name" label="Menu Name" required error={errors.name?.message} placeholder="Enter menu name" fieldProps={register('name')} />
      <SelectDropdown
        id="parent-menu"
        label="Parent Menu"
        options={parentOptions}
        value={parentOptions.find((o) => o.value === watch('parentId')) || null}
        onChange={(opt) => setValue('parentId', opt ? (opt.value as number) : 0)}
        placeholder="None (Root Menu)"
        isLoading={parentMenuDropdown.loading}
      />
      <TextInput id="menu-url" label="URL / Route" placeholder="Enter URL or route" fieldProps={register('url')} />
      <TextInput id="menu-icon" label="Icon" placeholder="Enter icon class" fieldProps={register('icon')} />
      <TextInput id="display-order" label="Display Order" type="number" fieldProps={register('displayOrder')} />
      <TextInput id="menu-area" label="Area" placeholder="Enter area" fieldProps={register('area')} />
      <TextInput id="menu-controller" label="Controller" placeholder="Enter controller" fieldProps={register('controller')} />
      <Controller
        name="isActive"
        control={control}
        render={({ field }) => (
          <FormField id="menu-active" label="Status">
            <FormControlLabel
              control={<Switch checked={field.value} onChange={(e) => field.onChange(e.target.checked)} color="primary" />}
              label="Active"
            />
          </FormField>
        )}
      />
    </FormModal>
  );
}
