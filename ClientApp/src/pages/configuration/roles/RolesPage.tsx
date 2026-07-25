import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  IconButton,
  Tooltip,
  Stack,
  TextField,
  InputAdornment,
  Typography,
  Checkbox,
  FormControlLabel,
  Collapse,
  Card,
  FormControl,
  MenuItem,
  Select,
} from '@mui/material';
import { Add, ArrowDownward, ArrowUpward, ChevronLeft, ChevronRight, Delete, Edit, ExpandLess, ExpandMore, FirstPage, LastPage, Search, Security } from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState, ErrorState, TableSkeleton } from '@/components/common/States';
import { DeleteConfirmationDialog } from '@/components/dialogs/DeleteConfirmationDialog';
import { ReusableModal } from '@/components/common/ReusableModal';
import { FormField, FormModal, TextInput } from '@/components/forms';
import { Can } from '@/components/common/Can';
import { roleApi } from '@/api/roleApi';
import { menuAccessApi } from '@/api/menuAccessApi';
import { dropdownApi } from '@/api/masterApi';
import { getErrorMessage } from '@/api/axiosClient';
import type { Role, RoleFormData } from '@/types/role';
import type { MenuAccessDto } from '@/types/menu';
import type { PagedResult } from '@/types/api';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

const roleSchema = yup.object({
  id: yup.number().default(0),
  name: yup.string().required('Role name is required'),
  isActive: yup.boolean().default(true),
  isAdmin: yup.boolean().default(false),
  selectedMenu: yup.string().required('At least one menu is required'),
});

type RoleFormValues = yup.InferType<typeof roleSchema>;

function getRoleTextValue(role: Role | null | undefined, keys: string[]) {
  const source = role as Record<string, unknown> | null | undefined;
  for (const key of keys) {
    const value = source?.[key];
    if (value !== undefined && value !== null && String(value).trim()) {
      return String(value);
    }
  }
  return '';
}

function normalizeMenuName(value: unknown) {
  return String(value ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
}

function getMenuOptionId(menu: { id?: number | string; Id?: number | string; value?: number | string; Value?: number | string }) {
  return menu.id ?? menu.Id ?? menu.value ?? menu.Value;
}

function getMenuOptionName(menu: { name?: string; Name?: string; label?: string; Label?: string }) {
  return menu.name ?? menu.Name ?? menu.label ?? menu.Label ?? '';
}

function getSelectedMenuIds(role?: Role | null, menuOptions: Array<{ id?: number | string; Id?: number | string; name?: string; Name?: string; value?: number | string; Value?: number | string; label?: string; Label?: string }> = []) {
  const directIds = getRoleTextValue(role, ['selectedMenuIds', 'selectedMenu_Ids', 'SelectedMenuIds', 'SelectedMenu_Ids']);
  if (directIds) return directIds;

  const selectedNames = getRoleTextValue(role, ['selectedMenu', 'SelectedMenu'])
    .split(',')
    .map(normalizeMenuName)
    .filter(Boolean);

  if (!selectedNames.length) return '';

  const selectedNameSet = new Set(selectedNames);
  return menuOptions
    .filter((menu) => selectedNameSet.has(normalizeMenuName(getMenuOptionName(menu))))
    .map((menu) => getMenuOptionId(menu))
    .filter((id) => id !== undefined && id !== null && String(id).trim())
    .map((id) => String(id))
    .join(',');
}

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
  whiteSpace: 'nowrap',
};

const sortableHeaderStyle: React.CSSProperties = {
  ...tableHeaderStyle,
  cursor: 'pointer',
};

function SortIcon({ field, sortField, sortOrder }: { field: string; sortField: string; sortOrder: 'asc' | 'desc' }) {
  if (field !== sortField) return null;
  return sortOrder === 'asc'
    ? <ArrowUpward sx={{ fontSize: 16, ml: 0.5, verticalAlign: 'middle' }} />
    : <ArrowDownward sx={{ fontSize: 16, ml: 0.5, verticalAlign: 'middle' }} />;
}

export default function RolesPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [modalOpen, setModalOpen] = useState(false);
  const [permissionModalOpen, setPermissionModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; role: Role | null }>({ open: false, role: null });
  const listQueryKey = ['roles', page, pageSize, search, sortField, sortOrder] as const;

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: listQueryKey,
    queryFn: async () => {
      const response = await roleApi.getAll({ page, pageSize, search, sortField, sortOrder });
      return response.data as PagedResult<Role>;
    },
  });

  const totalRecords = data?.recordsFiltered ?? data?.recordsTotal ?? 0;
  const totalPages = totalRecords > 0 ? Math.ceil(totalRecords / pageSize) : 0;
  const startRecord = totalRecords > 0 ? (page - 1) * pageSize + 1 : 0;
  const endRecord = data ? Math.min((page - 1) * pageSize + data.data.length, totalRecords) : 0;

  useEffect(() => {
    if (totalPages > 0 && page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
    setPage(1);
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

  const deleteMutation = useMutation({
    mutationFn: (id: number) => roleApi.delete(id),
    onSuccess: (response) => {
      if (!response.isSuccess) {
        toast.error(response.message || 'Delete failed');
        return;
      }
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      toast.success(response.message || 'Role deleted successfully');
      setDeleteDialog({ open: false, role: null });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  return (
    <Box>
      <PageHeader
        title="Roles"
        subtitle="Manage system roles and permissions"
        actions={
          <Button variant="contained" startIcon={<Add />} onClick={() => { setSelectedRole(null); setModalOpen(true); }} sx={{ borderRadius: '12px', textTransform: 'none', fontWeight: 600 }}>
            Add New
          </Button>
        }
      />

      <Box sx={{ mb: 2 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField
            size="small"
            placeholder="Search roles..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            sx={{ minWidth: 300 }}
            InputProps={{ startAdornment: <InputAdornment position="start"><Search /></InputAdornment> }}
          />
        </Stack>
      </Box>

      {isLoading ? <TableSkeleton rows={5} columns={6} /> :
        error ? <ErrorState onRetry={() => refetch()} /> :
          !data?.data?.length ? <EmptyState title="No roles found" /> : (
            <Box sx={{ maxWidth: '100%', minWidth: 0 }}>
              <Box className="table-scroll-region">
                <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', borderRadius: 8, overflow: 'hidden' }}>
                <thead>
                  <tr>
                    <th style={{ ...tableHeaderStyle, textAlign: 'center', width: 80 }}>Sr.No</th>
                    <th style={sortField === 'name' ? sortableHeaderStyle : tableHeaderStyle} onClick={() => handleSort('name')}>
                      Role Name<SortIcon field="name" sortField={sortField} sortOrder={sortOrder} />
                    </th>
                    <th style={sortField === 'isAdmin' ? sortableHeaderStyle : tableHeaderStyle} onClick={() => handleSort('isAdmin')}>
                      Admin<SortIcon field="isAdmin" sortField={sortField} sortOrder={sortOrder} />
                    </th>
                    <th style={tableHeaderStyle}>Menus</th>
                    <th style={sortField === 'isActive' ? sortableHeaderStyle : tableHeaderStyle} onClick={() => handleSort('isActive')}>
                      Status<SortIcon field="isActive" sortField={sortField} sortOrder={sortOrder} />
                    </th>
                    <th style={{ ...tableHeaderStyle, textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.data.map((role, index) => (
                    <tr key={role.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                      <td style={{ ...tableCellStyle, textAlign: 'center' }}>{(page - 1) * pageSize + index + 1}</td>
                      <td style={{ ...tableCellStyle, fontWeight: 500 }}>{role.name}</td>
                      <td style={tableCellStyle}>{role.isAdmin ? 'Yes' : 'No'}</td>
                      <td style={{ ...tableCellStyle, maxWidth: 360, overflow: 'hidden', textOverflow: 'ellipsis' }} title={role.selectedMenu || '-'}>
                        {role.selectedMenu || '-'}
                      </td>
                      <td style={tableCellStyle}><StatusBadge isActive={role.isActive} /></td>
                      <td style={{ ...tableCellStyle, textAlign: 'center' }}>
                        <Stack direction="row" spacing={0.5} justifyContent="center">
                          <Can permission="role.permission">
                            <Tooltip title="Manage Permissions">
                              <IconButton size="small" onClick={() => { setSelectedRole(role); setPermissionModalOpen(true); }} color="secondary" aria-label={`Manage permissions for ${role.name}`}><Security fontSize="small" /></IconButton>
                            </Tooltip>
                          </Can>
                          <Tooltip title="Edit">
                            <IconButton size="small" onClick={() => { setSelectedRole(role); setModalOpen(true); }} color="primary" aria-label={`Edit ${role.name}`}><Edit fontSize="small" /></IconButton>
                          </Tooltip>
                          <Tooltip title="Delete">
                            <IconButton size="small" onClick={() => setDeleteDialog({ open: true, role })} color="error" aria-label={`Delete ${role.name}`}><Delete fontSize="small" /></IconButton>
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
                    Showing {startRecord} to {endRecord} of {totalRecords} roles
                  </Typography>
                  <FormControl size="small" sx={{ minWidth: 86 }}>
                    <Select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }} variant="outlined" sx={{ fontSize: '0.875rem' }} aria-label="Rows per page">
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

      <RoleFormModal
        open={modalOpen}
        role={selectedRole}
        onClose={() => { setModalOpen(false); setSelectedRole(null); }}
        onSuccess={async () => {
          setModalOpen(false);
          setSelectedRole(null);
          await queryClient.invalidateQueries({ queryKey: listQueryKey, exact: true });
          await queryClient.refetchQueries({ queryKey: listQueryKey, exact: true, type: 'active' });
        }}
      />

      <RolePermissionModal
        open={permissionModalOpen}
        role={selectedRole}
        onClose={() => { setPermissionModalOpen(false); setSelectedRole(null); }}
        onSuccess={async () => {
          setPermissionModalOpen(false);
          setSelectedRole(null);
          await queryClient.invalidateQueries({ queryKey: listQueryKey, exact: true });
          await queryClient.refetchQueries({ queryKey: listQueryKey, exact: true, type: 'active' });
        }}
      />

      <DeleteConfirmationDialog
        open={deleteDialog.open}
        title="Delete Role"
        itemName={deleteDialog.role?.name || ''}
        onConfirm={() => deleteDialog.role && deleteMutation.mutate(deleteDialog.role.id)}
        onCancel={() => setDeleteDialog({ open: false, role: null })}
        isLoading={deleteMutation.isPending}
      />
    </Box>
  );
}

function RoleFormModal({ open, role, onClose, onSuccess }: { open: boolean; role: Role | null; onClose: () => void; onSuccess: () => void | Promise<void> }) {
  const queryClient = useQueryClient();
  const isEdit = !!role;
  const [selectedMenuIds, setSelectedMenuIds] = useState<string[]>([]);
  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm<RoleFormValues>({
    resolver: yupResolver(roleSchema) as any,
  });

  const { data: menuResponse, isLoading: menusLoading } = useQuery({
    queryKey: ['role-menu-dropdown'],
    queryFn: () => dropdownApi.getMenuList(),
    enabled: open,
  });

  const { data: roleDetailResponse } = useQuery({
    queryKey: ['role-detail', role?.id],
    queryFn: () => roleApi.getById(role!.id),
    enabled: open && !!role?.id,
    staleTime: 0,
    refetchOnMount: 'always',
  });

  const menuOptions = useMemo(() => menuResponse?.data ?? [], [menuResponse?.data]);
  const roleDetail = useMemo(() => {
    const detail = roleDetailResponse?.data;
    if (!detail) return role;

    return {
      ...role,
      ...detail,
      selectedMenu: detail.selectedMenu || role?.selectedMenu,
      selectedMenuIds: detail.selectedMenuIds || detail.selectedMenu_Ids || role?.selectedMenuIds || role?.selectedMenu_Ids,
      selectedMenu_Ids: detail.selectedMenu_Ids || detail.selectedMenuIds || role?.selectedMenu_Ids || role?.selectedMenuIds,
    };
  }, [roleDetailResponse?.data, role]);

  useEffect(() => {
    if (open) {
      if (roleDetail) {
        const selectedMenuIdValue = getSelectedMenuIds(roleDetail, menuOptions);
        const menuIds = selectedMenuIdValue.split(',').map((x) => x.trim()).filter(Boolean);
        setSelectedMenuIds(menuIds);
        reset({
          id: roleDetail.id,
          name: roleDetail.name,
          isActive: roleDetail.isActive,
          isAdmin: roleDetail.isAdmin,
          selectedMenu: selectedMenuIdValue,
        });
      } else {
        setSelectedMenuIds([]);
        reset({ id: 0, name: '', isActive: true, isAdmin: false, selectedMenu: '' });
      }
    }
  }, [open, roleDetail, reset, menuOptions]);

  const saveMutation = useMutation({
    mutationFn: (data: RoleFormData) => roleApi.save(data),
    onSuccess: async (response, variables) => {
      if (!response.isSuccess) {
        toast.error(response.message || 'Save failed');
        return;
      }
      if (variables.id) {
        queryClient.removeQueries({ queryKey: ['role-detail', variables.id], exact: true });
      }
      toast.success(response.message || `Role ${isEdit ? 'updated' : 'created'} successfully`);
      await onSuccess();
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const handleMenuChange = (value: string[]) => {
    setSelectedMenuIds(value);
    setValue('selectedMenu', value.join(','), { shouldValidate: true });
  };

  const onSubmit = (data: any) => {
    saveMutation.mutate({ id: data.id || 0, name: data.name, isActive: data.isActive, isAdmin: data.isAdmin || false, selectedMenu: selectedMenuIds.join(',') });
  };

  return (
    <FormModal
      open={open}
      title={isEdit ? 'Edit Role' : 'Add Role'}
      onClose={onClose}
      maxWidth="sm"
      onSubmit={handleSubmit(onSubmit)}
      isSubmitting={saveMutation.isPending}
    >
      <TextInput id="role-name" label="Role Name" required fullWidth error={errors.name?.message} placeholder="Enter role name" fieldProps={register('name')} />
      <FormField id="role-menu" label="Menus" required fullWidth error={errors.selectedMenu?.message}>
        <FormControl fullWidth size="small" error={!!errors.selectedMenu}>
          <Select
            id="role-menu"
            multiple
            value={selectedMenuIds}
            onChange={(event) => handleMenuChange(typeof event.target.value === 'string' ? event.target.value.split(',') : event.target.value)}
            renderValue={(selected) => {
              const labels = selected
                .map((id) => {
                  const option = menuOptions.find((menu) => String(getMenuOptionId(menu)) === id);
                  return option ? getMenuOptionName(option) : '';
                })
                .filter(Boolean);
              return labels.length ? labels.join(', ') : 'Select menus';
            }}
            disabled={menusLoading}
            displayEmpty
            sx={{
              minHeight: 44,
              bgcolor: '#fbfcfe',
              '& fieldset': { borderColor: errors.selectedMenu ? 'error.main' : '#d0d5dd' },
            }}
          >
            {menuOptions.map((menu) => {
              const optionId = getMenuOptionId(menu);
              const value = String(optionId);
              const label = getMenuOptionName(menu);
              return (
                <MenuItem key={value} value={value}>
                  <Checkbox checked={selectedMenuIds.includes(value)} />
                  <Typography variant="body2">{label}</Typography>
                </MenuItem>
              );
            })}
          </Select>
        </FormControl>
      </FormField>
    </FormModal>
  );
}

interface PermissionState {
  [menuId: number]: { isRead: boolean; isCreate: boolean; isUpdate: boolean; isDelete: boolean };
}

function RolePermissionModal({ open, role, onClose, onSuccess }: { open: boolean; role: Role | null; onClose: () => void; onSuccess: () => void | Promise<void> }) {
  const queryClient = useQueryClient();
  const [permissions, setPermissions] = useState<PermissionState>({});
  const [expandedMenus, setExpandedMenus] = useState<number[]>([]);
  const [hasChanges, setHasChanges] = useState(false);

  const { data: menuAccessData, isLoading } = useQuery({
    queryKey: ['menuAccess'],
    queryFn: async () => {
      const response = await menuAccessApi.getMenuAccess();
      return response;
    },
    enabled: open,
  });

  // Parse existing permissions from role's selected menu ids.
  React.useEffect(() => {
    const selectedMenuIds = getSelectedMenuIds(role);
    if (selectedMenuIds && menuAccessData) {
      try {
        const menuIds = selectedMenuIds.split(',').map(Number).filter(Boolean);
        const newPermissions: PermissionState = {};
        menuAccessData.forEach((m) => {
          if (menuIds.includes(m.id)) {
            newPermissions[m.id] = { isRead: true, isCreate: true, isUpdate: true, isDelete: true };
          }
        });
        setPermissions(newPermissions);
      } catch {
        setPermissions({});
      }
    }
  }, [role, menuAccessData]);

  const parentMenus = menuAccessData?.filter((m) => !m.parentId || m.parentId === 0) || [];
  const childMenus = menuAccessData?.filter((m) => m.parentId && m.parentId > 0) || [];

  const toggleExpand = (id: number) => {
    setExpandedMenus((prev) => prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]);
  };

  const togglePermission = (menuId: number, perm: 'isRead' | 'isCreate' | 'isUpdate' | 'isDelete') => {
    setPermissions((prev) => {
      const current = prev[menuId] || { isRead: false, isCreate: false, isUpdate: false, isDelete: false };
      return { ...prev, [menuId]: { ...current, [perm]: !current[perm] } };
    });
    setHasChanges(true);
  };

  const toggleAllPermissions = (menuId: number) => {
    setPermissions((prev) => {
      const current = prev[menuId];
      const allSelected = current?.isRead && current?.isCreate && current?.isUpdate && current?.isDelete;
      return { ...prev, [menuId]: { isRead: !allSelected, isCreate: !allSelected, isUpdate: !allSelected, isDelete: !allSelected } };
    });
    setHasChanges(true);
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!role) return;
      const menuIds = Object.keys(permissions).map(Number).filter((id) => {
        const p = permissions[id];
        return p.isRead || p.isCreate || p.isUpdate || p.isDelete;
      });
      return roleApi.save({ id: role.id, name: role.name, isActive: role.isActive, isAdmin: role.isAdmin, selectedMenu: menuIds.join(',') });
    },
    onSuccess: async (response) => {
      if (!response?.isSuccess) {
        toast.error(response?.message || 'Save failed');
        return;
      }
      toast.success(response.message || 'Permissions saved successfully');
      setHasChanges(false);
      await onSuccess();
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  return (
    <ReusableModal
      open={open}
      title={`Permissions: ${role?.name || ''}`}
      onClose={onClose}
      maxWidth="md"
      actions={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="contained" onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending || !hasChanges}>
            {saveMutation.isPending ? 'Saving...' : 'Save Permissions'}
          </Button>
        </>
      }
    >
      {isLoading ? <Typography textAlign="center" py={4}>Loading menus...</Typography> : (
        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Check the permissions you want to assign to this role.
          </Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 1, mb: 2, px: 1 }}>
            <Typography variant="caption" fontWeight={600}>Menu</Typography>
            <Typography variant="caption" fontWeight={600} textAlign="center">View</Typography>
            <Typography variant="caption" fontWeight={600} textAlign="center">Create</Typography>
            <Typography variant="caption" fontWeight={600} textAlign="center">Edit</Typography>
            <Typography variant="caption" fontWeight={600} textAlign="center">Delete</Typography>
          </Box>

          {parentMenus.map((parent) => {
            const children = childMenus.filter((c) => c.parentId === parent.id);
            const isExpanded = expandedMenus.includes(parent.id);
            const parentPerms = permissions[parent.id];

            return (
              <Card key={parent.id} sx={{ mb: 1 }}>
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 1, alignItems: 'center', py: 1, px: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    {children.length > 0 && (
                      <IconButton size="small" onClick={() => toggleExpand(parent.id)}>
                        {isExpanded ? <ExpandLess fontSize="small" /> : <ExpandMore fontSize="small" />}
                      </IconButton>
                    )}
                    <FormControlLabel
                      control={<Checkbox size="small" checked={!!parentPerms?.isRead && !!parentPerms?.isCreate && !!parentPerms?.isUpdate && !!parentPerms?.isDelete} onChange={() => toggleAllPermissions(parent.id)} />}
                      label={<Typography variant="body2" fontWeight={500}>{parent.name}</Typography>}
                    />
                  </Box>
                  {(['isRead', 'isCreate', 'isUpdate', 'isDelete'] as const).map((perm) => (
                    <Box key={perm} sx={{ textAlign: 'center' }}>
                      <Checkbox size="small" checked={!!parentPerms?.[perm]} onChange={() => togglePermission(parent.id, perm)} />
                    </Box>
                  ))}
                </Box>

                <Collapse in={isExpanded}>
                  <Box sx={{ pl: 4, pb: 1 }}>
                    {children.map((child) => {
                      const childPerms = permissions[child.id];
                      return (
                        <Box key={child.id} sx={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 1, alignItems: 'center', py: 0.5 }}>
                          <Typography variant="body2" sx={{ pl: 4 }}>{child.name}</Typography>
                          {(['isRead', 'isCreate', 'isUpdate', 'isDelete'] as const).map((perm) => (
                            <Box key={perm} sx={{ textAlign: 'center' }}>
                              <Checkbox size="small" checked={!!childPerms?.[perm]} onChange={() => togglePermission(child.id, perm)} />
                            </Box>
                          ))}
                        </Box>
                      );
                    })}
                  </Box>
                </Collapse>
              </Card>
            );
          })}
        </Box>
      )}
    </ReusableModal>
  );
}
