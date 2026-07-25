import React, { useEffect, useState, useCallback } from 'react';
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
  Select,
  MenuItem,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Search,
  Visibility,
  ArrowUpward,
  ArrowDownward,
  UnfoldMore,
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
import { ReusableModal } from '@/components/common/ReusableModal';
import { FormModal, PasswordInput, SelectDropdown, TextInput } from '@/components/forms';
import { userApi } from '@/api/userApi';
import { dropdownApi } from '@/api/masterApi';
import { getErrorMessage } from '@/api/axiosClient';
import type { User, UserFormData } from '@/types/user';
import type { PagedResult } from '@/types/api';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useAsyncSelect } from '@/components/common/SearchableSelect';

const userSchema = yup.object({
  id: yup.number().default(0),
  userName: yup.string().required('Username is required'),
  email: yup.string().email('Invalid email').required('Email is required'),
  mobileNumber: yup
    .string()
    .required('Mobile number is required')
    .matches(/^\d{10}$/, 'Mobile number must be exactly 10 digits'),
  roleId: yup.number().required('Role is required').min(1, 'Role is required'),
  password: yup.string().when('id', {
    is: (val: number) => !val || val === 0,
    then: (schema) => schema.required('Password is required').min(4, 'Password must be at least 4 characters'),
    otherwise: (schema) => schema.optional(),
  }),
  isActive: yup.boolean().default(true),
});

type UserFormValues = yup.InferType<typeof userSchema>;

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
  if (field !== sortField) return <UnfoldMore sx={{ fontSize: 17, ml: 0.5, verticalAlign: 'middle', color: 'text.disabled' }} />;
  return sortOrder === 'asc'
    ? <ArrowUpward sx={{ fontSize: 16, ml: 0.5, verticalAlign: 'middle' }} />
    : <ArrowDownward sx={{ fontSize: 16, ml: 0.5, verticalAlign: 'middle' }} />;
}

export default function UsersPage() {
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState('userName');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [modalOpen, setModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; user: User | null }>({ open: false, user: null });
  const [resetDialog, setResetDialog] = useState<{ open: boolean; user: User | null }>({ open: false, user: null });
  const listQueryKey = ['users', page, pageSize, search, sortField, sortOrder] as const;

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: listQueryKey,
    queryFn: async () => {
      const start = (page - 1) * pageSize;
      console.debug('Users pagination request', { currentPage: page, start, pageSize });
      const response = await userApi.getAll({ page, pageSize, search, sortField, sortOrder });
      return response.data as PagedResult<User>;
    },
  });

  const roleDropdown = useAsyncSelect(
    useCallback(() => dropdownApi.getRoleName(), []),
    useCallback((item: any) => ({ label: item.name, value: item.id }), []),
  );

  const deleteMutation = useMutation({
    mutationFn: (id: number) => userApi.delete(id),
    onSuccess: (response) => {
      if (response.isSuccess) {
        queryClient.invalidateQueries({ queryKey: ['users'] });
        toast.success(response.message || 'User deleted successfully');
        setDeleteDialog({ open: false, user: null });
      } else {
        toast.error(response.message || 'Unable to delete user');
      }
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });

  const resetPasswordMutation = useMutation({
    mutationFn: (username: string) => userApi.resetPassword(username),
    onSuccess: () => {
      toast.success('Password reset to default successfully');
      setResetDialog({ open: false, user: null });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });

  const handleAdd = () => {
    setSelectedUser(null);
    setModalOpen(true);
  };

  const handleEdit = (user: User) => {
    setSelectedUser(user);
    setModalOpen(true);
  };

  const handleView = (user: User) => {
    setSelectedUser(user);
    setViewModalOpen(true);
  };

  const handleDelete = (user: User) => {
    setDeleteDialog({ open: true, user });
  };

  const handleResetPassword = (user: User) => {
    setResetDialog({ open: true, user });
  };

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
    setPage(1);
  };

  const users = data?.data ?? [];
  const totalRecords = data?.recordsFiltered ?? data?.recordsTotal ?? users.length;
  const totalPages = totalRecords > 0 ? Math.ceil(totalRecords / pageSize) : 0;
  const startRecord = totalRecords > 0 ? (page - 1) * pageSize + 1 : 0;
  const endRecord = data ? Math.min((page - 1) * pageSize + users.length, totalRecords) : 0;

  useEffect(() => {
    if (totalPages > 0 && page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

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
      <Button
        key={p}
        size="small"
        variant={p === page ? 'contained' : 'text'}
        onClick={() => setPage(p)}
        sx={{ minWidth: 32, height: 32, borderRadius: 1 }}
      >
        {p}
      </Button>
    ));
  };

  return (
    <Box>
      <PageHeader
        title="Users"
        subtitle="Manage system users"
        actions={
          <Button variant="contained" startIcon={<Add />} onClick={handleAdd} sx={{ borderRadius: '12px', textTransform: 'none', fontWeight: 600 }}>
            Add New
          </Button>
        }
      />

      <Box sx={{ mb: 2 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField
            size="small"
            placeholder="Search users..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            sx={{ minWidth: 300 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
            }}
          />
        </Stack>
      </Box>

      {isLoading ? (
        <TableSkeleton rows={5} columns={6} />
      ) : error ? (
        <ErrorState onRetry={() => refetch()} />
      ) : !data?.data?.length ? (
        <EmptyState title="No users found" description="Create your first user to get started." action={
          <Button variant="contained" startIcon={<Add />} onClick={handleAdd}>Add New</Button>
        } />
      ) : (
        <Box sx={{ maxWidth: '100%', minWidth: 0 }}>
          <Box className="table-scroll-region">
            <table style={{ width: '100%', minWidth: 860, borderCollapse: 'collapse', backgroundColor: 'white', borderRadius: 8, overflow: 'hidden' }}>
            <thead>
              <tr>
                <th style={{ ...tableHeaderStyle, textAlign: 'center', width: 80 }}>Sr.No</th>
                <th style={sortField === 'userName' ? sortableHeaderStyle : tableHeaderStyle} onClick={() => handleSort('userName')}>
                  Username<SortIcon field="userName" sortField={sortField} sortOrder={sortOrder} />
                </th>
                <th style={sortField === 'email' ? sortableHeaderStyle : tableHeaderStyle} onClick={() => handleSort('email')}>
                  Email<SortIcon field="email" sortField={sortField} sortOrder={sortOrder} />
                </th>
                <th style={sortField === 'mobileNumber' ? sortableHeaderStyle : tableHeaderStyle} onClick={() => handleSort('mobileNumber')}>
                  Mobile<SortIcon field="mobileNumber" sortField={sortField} sortOrder={sortOrder} />
                </th>
                <th style={sortField === 'isActive' ? sortableHeaderStyle : tableHeaderStyle} onClick={() => handleSort('isActive')}>
                  Status<SortIcon field="isActive" sortField={sortField} sortOrder={sortOrder} />
                </th>
                <th style={{ ...tableHeaderStyle, textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user, index) => (
                <tr key={user.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={{ ...tableCellStyle, textAlign: 'center' }}>{(page - 1) * pageSize + index + 1}</td>
                  <td style={{ ...tableCellStyle, fontWeight: 500 }}>{user.userName || '-'}</td>
                  <td style={tableCellStyle}>{user.email || '-'}</td>
                  <td style={tableCellStyle}>{user.mobileNumber || '-'}</td>
                  <td style={tableCellStyle}>
                    <StatusBadge isActive={user.isActive} />
                  </td>
                  <td style={{ ...tableCellStyle, textAlign: 'center' }}>
                    <Stack direction="row" spacing={0.5} justifyContent="center">
                      <Tooltip title="View">
                        <IconButton size="small" onClick={() => handleView(user)} color="info">
                          <Visibility fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit">
                        <IconButton size="small" onClick={() => handleEdit(user)} color="primary" aria-label={`Edit ${user.userName}`}>
                          <Edit fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton size="small" onClick={() => handleDelete(user)} color="error" aria-label={`Delete ${user.userName}`}>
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
                Showing {startRecord} to {endRecord} of {totalRecords} users
              </Typography>
              <FormControl size="small" sx={{ minWidth: 86 }}>
                <Select
                  value={pageSize}
                  onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
                  variant="outlined"
                  sx={{ fontSize: '0.875rem' }}
                  aria-label="Rows per page"
                >
                  {[5, 10, 25, 50].map((size) => <MenuItem key={size} value={size}>{size}</MenuItem>)}
                </Select>
              </FormControl>
            </Stack>
            <Stack direction="row" spacing={0.5} alignItems="center" flexWrap="wrap">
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

      <UserFormModal
        open={modalOpen}
        user={selectedUser}
        onClose={() => { setModalOpen(false); setSelectedUser(null); }}
        onSuccess={async () => {
          setModalOpen(false);
          setSelectedUser(null);
          await queryClient.invalidateQueries({ queryKey: listQueryKey, exact: true });
          await queryClient.refetchQueries({ queryKey: listQueryKey, exact: true, type: 'active' });
        }}
        roleDropdown={roleDropdown}
      />

      <ViewUserModal
        open={viewModalOpen}
        user={selectedUser}
        onClose={() => { setViewModalOpen(false); setSelectedUser(null); }}
      />

      <DeleteConfirmationDialog
        open={deleteDialog.open}
        title="Delete User"
        itemName={deleteDialog.user?.userName || ''}
        onConfirm={() => deleteDialog.user && deleteMutation.mutate(deleteDialog.user.id)}
        onCancel={() => setDeleteDialog({ open: false, user: null })}
        isLoading={deleteMutation.isPending}
      />

      <ReusableModal
        open={resetDialog.open}
        title="Reset Password"
        onClose={() => setResetDialog({ open: false, user: null })}
        maxWidth="xs"
        actions={
          <>
            <Button onClick={() => setResetDialog({ open: false, user: null })}>Cancel</Button>
            <Button
              variant="contained"
              color="warning"
              onClick={() => resetDialog.user && resetPasswordMutation.mutate(resetDialog.user.userName)}
              disabled={resetPasswordMutation.isPending}
            >
              {resetPasswordMutation.isPending ? 'Resetting...' : 'Reset to Default'}
            </Button>
          </>
        }
      >
        <Typography>Are you sure you want to reset the password for <strong>{resetDialog.user?.userName}</strong>?</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>The password will be reset to the default value.</Typography>
      </ReusableModal>
    </Box>
  );
}

function UserFormModal({
  open,
  user,
  onClose,
  onSuccess,
  roleDropdown,
}: {
  open: boolean;
  user: User | null;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
  roleDropdown: ReturnType<typeof useAsyncSelect>;
}) {
  const queryClient = useQueryClient();
  const isEdit = !!user;

  const { register, handleSubmit, formState: { errors }, reset, watch, setValue } = useForm<UserFormValues>({
    resolver: yupResolver(userSchema) as any,
    mode: 'onBlur',
    defaultValues: {
      id: 0,
      userName: '',
      email: '',
      mobileNumber: '',
      roleId: 0,
      password: '',
      isActive: true,
    },
  });
  const mobileField = register('mobileNumber');

  React.useEffect(() => {
    if (open) {
      roleDropdown.load();
      if (user) {
        reset({
          id: user.id,
          userName: user.userName,
          email: user.email,
          mobileNumber: user.mobileNumber,
          roleId: user.roleId,
          password: '',
          isActive: user.isActive,
        });
        if (user.roleId) {
          // Find the role option
        }
      } else {
        reset({ id: 0, userName: '', email: '', mobileNumber: '', roleId: 0, password: '', isActive: true });
      }
    }
  }, [open, user]);

  const saveMutation = useMutation({
    mutationFn: (data: UserFormData) => userApi.add(data),
    onSuccess: async (response) => {
      if (response.isSuccess) {
        toast.success(response.message || `User ${isEdit ? 'updated' : 'created'} successfully`);
        await onSuccess();
      } else {
        toast.error(response.message || `Unable to ${isEdit ? 'update' : 'create'} user`);
      }
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });

  const onSubmit = (data: any) => {
    saveMutation.mutate({
      id: data.id || 0,
      userName: data.userName,
      email: data.email,
      mobileNumber: data.mobileNumber,
      roleId: data.roleId,
      password: data.password || '',
      isActive: data.isActive,
    });
  };

  return (
    <FormModal
      open={open}
      title={isEdit ? 'Edit User' : 'Add User'}
      onClose={saveMutation.isPending ? () => {} : onClose}
      onSubmit={handleSubmit(onSubmit)}
      isSubmitting={saveMutation.isPending}
      submitText={isEdit ? 'Update' : 'Save'}
      maxWidth="sm"
    >
      <TextInput
        id="userName"
        label="Username"
        required
        placeholder="Enter username"
        autoComplete="username"
        error={errors.userName?.message}
        fieldProps={register('userName')}
      />
      <TextInput
        id="email"
        label="Email"
        required
        type="email"
        placeholder="name@example.com"
        autoComplete="email"
        error={errors.email?.message}
        fieldProps={register('email')}
      />
      <TextInput
        id="mobileNumber"
        label="Mobile Number"
        required
        placeholder="Enter mobile number"
        autoComplete="tel"
        error={errors.mobileNumber?.message}
        type="tel"
        inputProps={{ inputMode: 'numeric', pattern: '[0-9]*', maxLength: 10 }}
        fieldProps={{
          ...mobileField,
          onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
            event.target.value = event.target.value.replace(/\D/g, '').slice(0, 10);
            mobileField.onChange(event);
          },
        }}
      />
      <SelectDropdown
        id="roleId"
        label="Role"
        required
        options={roleDropdown.options}
        value={roleDropdown.options.find((o) => o.value === watch('roleId')) || null}
        onChange={(opt) => setValue('roleId', opt ? (opt.value as number) : 0, { shouldDirty: true, shouldValidate: true })}
        error={errors.roleId?.message}
        isLoading={roleDropdown.loading}
        placeholder="Select Role"
      />
      {!isEdit && (
        <>
          <PasswordInput
            id="password"
            label="Password"
            required
            placeholder="Enter password"
            autoComplete="new-password"
            error={errors.password?.message}
            fieldProps={register('password')}
          />
        </>
      )}
    </FormModal>
  );
}

function ViewUserModal({
  open,
  user,
  onClose,
}: {
  open: boolean;
  user: User | null;
  onClose: () => void;
}) {
  if (!user) return null;

  return (
    <ReusableModal
      open={open}
      title="View User"
      onClose={onClose}
      maxWidth="sm"
      actions={<Button onClick={onClose}>Close</Button>}
    >
      <Stack spacing={2}>
        <Box sx={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 1.5 }}>
          <Typography variant="body2" color="text.secondary" fontWeight={500}>Username:</Typography>
          <Typography variant="body2">{user.userName}</Typography>
          <Typography variant="body2" color="text.secondary" fontWeight={500}>Email:</Typography>
          <Typography variant="body2">{user.email}</Typography>
          <Typography variant="body2" color="text.secondary" fontWeight={500}>Mobile:</Typography>
          <Typography variant="body2">{user.mobileNumber}</Typography>
          <Typography variant="body2" color="text.secondary" fontWeight={500}>Role:</Typography>
          <Typography variant="body2">{user.rolename || '-'}</Typography>
          <Typography variant="body2" color="text.secondary" fontWeight={500}>Status:</Typography>
          <StatusBadge isActive={user.isActive} />
        </Box>
      </Stack>
    </ReusableModal>
  );
}
