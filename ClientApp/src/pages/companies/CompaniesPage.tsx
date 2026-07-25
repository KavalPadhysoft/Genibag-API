import React, { useCallback, useEffect, useRef, useState } from 'react';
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
  ArrowDownward,
  ArrowUpward,
  ChevronLeft,
  ChevronRight,
  Delete,
  Edit,
  FirstPage,
  LastPage,
  Search,
} from '@mui/icons-material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Controller, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import toast from 'react-hot-toast';
import { EmptyState, ErrorState, TableSkeleton } from '@/components/common/States';
import { PageHeader } from '@/components/common/PageHeader';
import { FormField, FormModal, SelectDropdown, TextInput } from '@/components/forms';
import { useAsyncSelect } from '@/components/common/SearchableSelect';
import type { SelectOption } from '@/components/common/SearchableSelect';
import { StatusBadge } from '@/components/common/StatusBadge';
import { DeleteConfirmationDialog } from '@/components/dialogs/DeleteConfirmationDialog';
import { getErrorMessage } from '@/api/axiosClient';
import { companyApi, dropdownApi, industryApi } from '@/api/masterApi';
import type { PagedResult } from '@/types/api';
import type { Industry } from '@/types/common';
import type { ClientCompany, ClientCompanyFormData } from '@/types/company';

const companySchema = yup.object({
  id: yup.number().default(0),
  company_Name: yup.string().trim().required('Company name is required'),
  contact_Person: yup.string().trim().required('Contact person is required').matches(/^[A-Za-z ]+$/, 'Contact person can contain alphabets and spaces only'),
  designation: yup.string().default(''),
  industry_Id: yup.number().nullable().required('Industry is required'),
  subIndustry_Id: yup.number().nullable().required('Sub Industry is required'),
  mobile_No: yup
    .string()
    .required('Mobile number is required')
    .matches(/^\d{10}$/, 'Mobile number must be exactly 10 digits'),
  alternate_Mobile_No: yup.string().default('').test('optional-mobile', 'Alternate mobile number must be exactly 10 digits', (value) => !value || /^\d{10}$/.test(value)),
  email: yup.string().email('Invalid email').required('Email is required'),
  website: yup.string().default('').test('optional-url', 'Website must be a valid URL', (value) => !value || yup.string().url().isValidSync(value)),
  address: yup.string().max(250, 'Address cannot exceed 250 characters').default(''),
  city: yup.number().nullable().required('City is required'),
  state_Id: yup.number().nullable().required('State is required'),
  country: yup.number().nullable().required('Country is required'),
  gst_No: yup.string().default('').transform((value) => (value || '').toUpperCase()).matches(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$|^$/, 'Please enter a valid GST number'),
  remarks: yup.string().max(200, 'Remarks cannot exceed 200 characters').default(''),
  isActive: yup.boolean().default(true),
});

interface CompanyFormValues {
  id: number;
  company_Name: string;
  contact_Person: string;
  designation: string;
  industry_Id: number | null;
  subIndustry_Id: number | null;
  mobile_No: string;
  alternate_Mobile_No: string;
  email: string;
  website: string;
  address: string;
  city: number | null;
  state_Id: number | null;
  country: number | null;
  gst_No: string;
  remarks: string;
  isActive: boolean;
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

function useDebounce(value: string, delay: number) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

export default function CompaniesPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 400);
  const [sortField, setSortField] = useState('company_Name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<ClientCompany | null>(null);
  const [editingCompanyId, setEditingCompanyId] = useState<number | null>(null);
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; company: ClientCompany | null }>({
    open: false,
    company: null,
  });
  const listQueryKey = ['companies', page, pageSize, debouncedSearch, sortField, sortOrder] as const;

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, pageSize]);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: listQueryKey,
    queryFn: async () => {
      const response = await companyApi.getAll({ page, pageSize, search: debouncedSearch, sortField, sortOrder });
      return response.data as PagedResult<ClientCompany>;
    },
  });

  const industryDropdown = useAsyncSelect(
    useCallback(() => dropdownApi.getIndustryDropdown(), []),
    useCallback((item: any) => ({ label: item.name, value: item.id }), []),
  );

  const deleteMutation = useMutation({
    mutationFn: (id: number) => companyApi.delete(id),
    onSuccess: (response) => {
      if (!response.isSuccess) {
        toast.error(response.message || 'Delete failed');
        return;
      }
      if (data?.data?.length === 1 && page > 1) {
        setPage((currentPage) => currentPage - 1);
      }
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      toast.success(response.message || 'Company deleted successfully');
      setDeleteDialog({ open: false, company: null });
    },
    onError: (mutationError) => toast.error(getErrorMessage(mutationError)),
  });

  const editMutation = useMutation({
    mutationFn: (id: number) => companyApi.getById(id),
    onSuccess: (response) => {
      if (!response.isSuccess || !response.data) {
        toast.error(response.message || 'Unable to load company details');
        return;
      }
      setSelectedCompany(response.data);
      setModalOpen(true);
    },
    onError: (mutationError) => toast.error(getErrorMessage(mutationError)),
    onSettled: () => setEditingCompanyId(null),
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

    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else if (page <= 3) {
      for (let i = 1; i <= 4; i++) pages.push(i);
      pages.push('...', totalPages);
    } else if (page >= totalPages - 2) {
      pages.push(1, '...');
      for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1, '...');
      for (let i = page - 1; i <= page + 1; i++) pages.push(i);
      pages.push('...', totalPages);
    }

    return pages.map((p, idx) => typeof p === 'string' ? (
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
    ));
  };

  const openAddModal = () => {
    setSelectedCompany(null);
    setModalOpen(true);
  };

  const openEditModal = (company: ClientCompany) => {
    setEditingCompanyId(company.id);
    editMutation.mutate(company.id);
  };

  return (
    <Box sx={{ maxWidth: '100%', overflowX: 'hidden' }}>
      <PageHeader
        title="Client Companies"
        subtitle="Manage client company records"
        actions={
          <Button variant="contained" startIcon={<Add />} onClick={openAddModal} sx={{ borderRadius: '12px', textTransform: 'none', fontWeight: 600 }}>
            Add New
          </Button>
        }
      />

      <Box sx={{ mb: 2 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
          <TextField
            size="small"
            placeholder="Search companies..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ minWidth: { xs: '100%', sm: 300 } }}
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
        <TableSkeleton rows={5} columns={9} />
      ) : error ? (
        <ErrorState onRetry={() => refetch()} />
      ) : !data?.data?.length ? (
        <EmptyState
          title="No companies found"
          description="Create your first client company to get started."
          action={
            <Button variant="contained" startIcon={<Add />} onClick={openAddModal}>
              Add New
            </Button>
          }
        />
      ) : (
        <Box sx={{ maxWidth: '100%', minWidth: 0 }}>
          <Box className="table-scroll-region">
            <table style={{ width: '100%', minWidth: 1080, borderCollapse: 'collapse', backgroundColor: 'white', borderRadius: 8, overflow: 'hidden' }}>
            <thead>
              <tr>
                <th style={{ ...tableHeaderStyle, textAlign: 'center', width: 80 }}>Sr.No</th>
                <th style={sortField === 'company_Name' ? sortableHeaderStyle : tableHeaderStyle} onClick={() => handleSort('company_Name')}>
                  Company<SortIcon field="company_Name" sortField={sortField} sortOrder={sortOrder} />
                </th>
                <th style={sortField === 'contact_Person' ? sortableHeaderStyle : tableHeaderStyle} onClick={() => handleSort('contact_Person')}>
                  Contact<SortIcon field="contact_Person" sortField={sortField} sortOrder={sortOrder} />
                </th>
                <th style={sortField === 'email' ? sortableHeaderStyle : tableHeaderStyle} onClick={() => handleSort('email')}>
                  Email<SortIcon field="email" sortField={sortField} sortOrder={sortOrder} />
                </th>
                <th style={tableHeaderStyle}>Mobile</th>
                <th style={sortField === 'industry_Name' ? sortableHeaderStyle : tableHeaderStyle} onClick={() => handleSort('industry_Name')}>
                  Industry<SortIcon field="industry_Name" sortField={sortField} sortOrder={sortOrder} />
                </th>
                <th style={tableHeaderStyle}>Sub Industry</th>
                <th style={sortField === 'isActive' ? sortableHeaderStyle : tableHeaderStyle} onClick={() => handleSort('isActive')}>
                  Status<SortIcon field="isActive" sortField={sortField} sortOrder={sortOrder} />
                </th>
                <th style={{ ...tableHeaderStyle, textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.data.map((company, index) => (
                <tr key={company.id}>
                  <td style={{ ...tableCellStyle, textAlign: 'center' }}>{(page - 1) * pageSize + index + 1}</td>
                  <td style={{ ...tableCellStyle, fontWeight: 500 }}>{company.company_Name}</td>
                  <td style={tableCellStyle}>{company.contact_Person || '-'}</td>
                  <td style={tableCellStyle}>{company.email || '-'}</td>
                  <td style={tableCellStyle}>{company.mobile_No || '-'}</td>
                  <td style={tableCellStyle}>{company.industry_Name || '-'}</td>
                  <td style={tableCellStyle}>{company.subIndustry_Name || '-'}</td>
                  <td style={tableCellStyle}><StatusBadge isActive={company.isActive} /></td>
                  <td style={{ ...tableCellStyle, textAlign: 'center' }}>
                    <Stack direction="row" spacing={0.5} justifyContent="center">
                      <Tooltip title="Edit">
                        <IconButton
                          size="small"
                          onClick={() => openEditModal(company)}
                          color="primary"
                          aria-label={`Edit ${company.company_Name}`}
                          disabled={editingCompanyId === company.id}
                        >
                          <Edit fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton
                          size="small"
                          onClick={() => setDeleteDialog({ open: true, company })}
                          color="error"
                          aria-label={`Delete ${company.company_Name}`}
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
                Showing {startRecord} to {endRecord} of {totalRecords} companies
              </Typography>
              <FormControl size="small" sx={{ minWidth: 80 }}>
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

      <CompanyFormModal
        open={modalOpen}
        company={selectedCompany}
        onClose={() => { setModalOpen(false); setSelectedCompany(null); }}
        onSuccess={async () => {
          setModalOpen(false);
          setSelectedCompany(null);
          await queryClient.invalidateQueries({ queryKey: listQueryKey, exact: true });
          await queryClient.refetchQueries({ queryKey: listQueryKey, exact: true, type: 'active' });
        }}
        industryDropdown={industryDropdown}
      />

      <DeleteConfirmationDialog
        open={deleteDialog.open}
        title="Delete Company"
        itemName={deleteDialog.company?.company_Name || ''}
        onConfirm={() => deleteDialog.company && deleteMutation.mutate(deleteDialog.company.id)}
        onCancel={() => setDeleteDialog({ open: false, company: null })}
        isLoading={deleteMutation.isPending}
      />
    </Box>
  );
}

function CompanyFormModal({
  open,
  company,
  onClose,
  onSuccess,
  industryDropdown,
}: {
  open: boolean;
  company: ClientCompany | null;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
  industryDropdown: ReturnType<typeof useAsyncSelect>;
}) {
  const isEdit = !!company;
  const [addIndustryOpen, setAddIndustryOpen] = useState(false);
  const [addSubIndustryOpen, setAddSubIndustryOpen] = useState(false);
  const [subIndustryOptions, setSubIndustryOptions] = useState<SelectOption[]>([]);
  const [subIndustryLoading, setSubIndustryLoading] = useState(false);
  const [stateOptions, setStateOptions] = useState<SelectOption[]>([]);
  const [stateLoading, setStateLoading] = useState(false);
  const [cityOptions, setCityOptions] = useState<SelectOption[]>([]);
  const [cityLoading, setCityLoading] = useState(false);
  const hydratedCompanyKey = useRef<string>('');
  const countryDropdown = useAsyncSelect(
    useCallback(() => dropdownApi.getCountryDropdown(), []),
    useCallback((item: any) => ({ label: item.name, value: Number(item.id) }), []),
  );
  const { register, handleSubmit, formState: { errors }, reset, watch, setValue, control } = useForm<CompanyFormValues>({
    resolver: yupResolver(companySchema) as any,
    defaultValues: {
      id: 0,
      company_Name: '',
      contact_Person: '',
      designation: '',
      industry_Id: null,
      subIndustry_Id: null,
      mobile_No: '',
      alternate_Mobile_No: '',
      email: '',
      website: '',
      address: '',
      city: null,
      state_Id: null,
      country: null,
      gst_No: '',
      remarks: '',
      isActive: true,
    },
  });
  const mobileField = register('mobile_No');
  const watchedIndustryId = watch('industry_Id');
  const watchedCountry = watch('country');
  const watchedState = watch('state_Id');

  const toNullableNumber = (value: unknown) => {
    if (value === null || value === undefined || value === '') return null;
    const numberValue = Number(value);
    return Number.isFinite(numberValue) && numberValue > 0 ? numberValue : null;
  };

  const getSelectedOption = (
    options: SelectOption[],
    value: number | null | undefined,
    fallbackLabel?: string | null,
  ): SelectOption | null => {
    const selectedValue = toNullableNumber(value);
    if (!selectedValue) return null;
    const option = options.find((item) => Number(item.value) === selectedValue);
    return option || (fallbackLabel ? { label: fallbackLabel, value: selectedValue } : null);
  };

  const getSelectedNumberOption = (
    options: SelectOption[],
    value: unknown,
  ): SelectOption | null => {
    const selectedValue = toNullableNumber(value);
    if (!selectedValue) return null;
    return options.find((item) => Number(item.value) === selectedValue) || null;
  };

  const loadSubIndustries = useCallback(async (industryId: number | null | undefined, selectedId?: number | null) => {
    if (!industryId) {
      setSubIndustryOptions([]);
      setValue('subIndustry_Id', null);
      return;
    }

    setSubIndustryLoading(true);
    try {
      let response = await dropdownApi.getSubIndustryDropdown(industryId);
      let items = response.data || [];

      if (!response.isSuccess || !Array.isArray(items)) {
        const fallbackResponse = await industryApi.getSubIndustries(industryId, {
          page: 1,
          pageSize: 1000,
          search: '',
          sortField: 'Name',
          sortOrder: 'asc',
        });
        response = {
          ...fallbackResponse,
          data: fallbackResponse.data?.data || [],
        } as any;
        items = response.data || [];
      }

      if (!response.isSuccess) {
        toast.error(response.message || 'Unable to load sub industries');
        setSubIndustryOptions([]);
        return;
      }
      const options = items.map((item: any) => ({ label: item.name, value: Number(item.id) }));
      setSubIndustryOptions(options);
      if (selectedId !== undefined) {
        setValue('subIndustry_Id', toNullableNumber(selectedId), { shouldValidate: true });
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
      setSubIndustryOptions([]);
    } finally {
      setSubIndustryLoading(false);
    }
  }, [setValue]);

  const loadStates = useCallback(async (countryId: number | null | undefined, selectedState?: number | null) => {
    if (!countryId) {
      setStateOptions([]);
      setCityOptions([]);
      setValue('state_Id', null, { shouldValidate: true });
      setValue('city', null, { shouldValidate: true });
      return;
    }

    setStateLoading(true);
    try {
      const response = await dropdownApi.getStateDropdown(countryId);
      if (!response.isSuccess) {
        toast.error(response.message || 'Unable to load states');
        setStateOptions([]);
        return;
      }
      const options = (response.data || []).map((item: any) => ({ label: item.name, value: Number(item.id) }));
      setStateOptions(options);
      if (selectedState !== undefined) {
        setValue('state_Id', selectedState || null, { shouldValidate: true });
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
      setStateOptions([]);
    } finally {
      setStateLoading(false);
    }
  }, [setValue]);

  const loadCities = useCallback(async (countryId: number | null | undefined, stateId: number | null | undefined, selectedCity?: number | null) => {
    if (!countryId || !stateId) {
      setCityOptions([]);
      setValue('city', null, { shouldValidate: true });
      return;
    }

    setCityLoading(true);
    try {
      const response = await dropdownApi.getCityDropdown(countryId, stateId);
      if (!response.isSuccess) {
        toast.error(response.message || 'Unable to load cities');
        setCityOptions([]);
        return;
      }
      const options = (response.data || []).map((item: any) => ({ label: item.name, value: Number(item.id) }));
      setCityOptions(options);
      if (selectedCity !== undefined) {
        setValue('city', selectedCity || null, { shouldValidate: true });
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
      setCityOptions([]);
    } finally {
      setCityLoading(false);
    }
  }, [setValue]);

  useEffect(() => {
    if (!open) return;
    const hydrateKey = company ? `edit-${company.id}` : 'add';
    if (hydratedCompanyKey.current === hydrateKey) return;
    hydratedCompanyKey.current = hydrateKey;

    industryDropdown.load();
    countryDropdown.load();
    if (company) {
      reset({
      id: company.id,
      company_Name: company.company_Name,
      contact_Person: company.contact_Person,
      designation: company.designation || '',
      industry_Id: toNullableNumber(company.industry_Id),
      subIndustry_Id: toNullableNumber(company.subIndustry_Id),
      mobile_No: company.mobile_No || '',
      alternate_Mobile_No: company.alternate_Mobile_No || '',
      email: company.email || '',
      website: company.website || '',
      address: company.address || '',
      city: toNullableNumber(company.city),
      state_Id: toNullableNumber(company.state_Id),
      country: toNullableNumber(company.country),
      gst_No: company.gst_No || '',
      remarks: company.remarks || '',
      isActive: company.isActive,
      });
      loadSubIndustries(toNullableNumber(company.industry_Id), toNullableNumber(company.subIndustry_Id));
      const countryId = toNullableNumber(company.country);
      const stateId = toNullableNumber(company.state_Id);
      const cityId = toNullableNumber(company.city);
      loadStates(countryId, stateId);
      loadCities(countryId, stateId, cityId);
    } else {
      reset({
      id: 0,
      company_Name: '',
      contact_Person: '',
      designation: '',
      industry_Id: null,
      subIndustry_Id: null,
      mobile_No: '',
      alternate_Mobile_No: '',
      email: '',
      website: '',
      address: '',
      city: null,
      state_Id: null,
      country: null,
      gst_No: '',
      remarks: '',
      isActive: true,
      });
      setSubIndustryOptions([]);
      setStateOptions([]);
      setCityOptions([]);
    }
  }, [open, company?.id, reset, loadSubIndustries, loadStates, loadCities]);

  useEffect(() => {
    if (!open) {
      hydratedCompanyKey.current = '';
    }
  }, [open]);

  const saveMutation = useMutation({
    mutationFn: (formData: ClientCompanyFormData) => companyApi.add(formData),
    onSuccess: async (response) => {
      if (!response.isSuccess) {
        toast.error(response.message || 'Save failed');
        return;
      }
      toast.success(response.message || `Company ${isEdit ? 'updated' : 'created'} successfully`);
      await onSuccess();
    },
    onError: (mutationError) => toast.error(getErrorMessage(mutationError)),
  });

  const onSubmit = (formData: CompanyFormValues) => {
    saveMutation.mutate({
      id: formData.id || 0,
      company_Name: formData.company_Name.trim(),
      contact_Person: formData.contact_Person.trim(),
      designation: (formData.designation || '').trim(),
      industry_Id: formData.industry_Id || null,
      subIndustry_Id: formData.subIndustry_Id || null,
      mobile_No: formData.mobile_No || '',
      alternate_Mobile_No: formData.alternate_Mobile_No || '',
      email: (formData.email || '').trim(),
      website: (formData.website || '').trim(),
      address: (formData.address || '').trim(),
      city: formData.city || null,
      state_Id: formData.state_Id || null,
      country: formData.country || null,
      gst_No: (formData.gst_No || '').trim().toUpperCase(),
      remarks: (formData.remarks || '').trim(),
      isActive: formData.isActive ?? true,
    });
  };

  return (
    <FormModal
      open={open}
      title={isEdit ? 'Edit Company' : 'Add Company'}
      onClose={saveMutation.isPending ? () => {} : onClose}
      maxWidth="lg"
      onSubmit={handleSubmit(onSubmit)}
      isSubmitting={saveMutation.isPending}
    >
      <TextInput id="company-name" label="Company Name" required error={errors.company_Name?.message} placeholder="Enter company name" fieldProps={register('company_Name')} />
      <TextInput id="contact-person" label="Contact Person" required error={errors.contact_Person?.message} placeholder="Enter contact person" fieldProps={register('contact_Person')} />
      <TextInput id="designation" label="Designation" error={errors.designation?.message} placeholder="Enter designation" fieldProps={register('designation')} />
      <Controller
        name="industry_Id"
        control={control}
        render={({ field }) => (
          <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 44px', gap: 1, alignItems: 'start' }}>
            <SelectDropdown
              id="industry"
              label="Industry"
              required
              options={industryDropdown.options}
              value={getSelectedOption(industryDropdown.options, field.value, company?.industry_Name)}
              onChange={(opt) => {
                const nextValue = opt ? (opt.value as number) : null;
                field.onChange(nextValue);
                setValue('subIndustry_Id', null, { shouldValidate: true });
                loadSubIndustries(nextValue);
              }}
              error={errors.industry_Id?.message}
              isLoading={industryDropdown.loading}
              placeholder="Select Industry"
            />
            <Tooltip title="Add Industry">
              <IconButton
                color="primary"
                aria-label="Add industry"
                onClick={() => setAddIndustryOpen(true)}
                sx={{ mt: '29px', width: 44, height: 44, border: '1px solid #f36b3a', borderRadius: '12px' }}
              >
                <Add />
              </IconButton>
            </Tooltip>
          </Box>
        )}
      />
      <Controller
        name="subIndustry_Id"
        control={control}
        render={({ field }) => (
          <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 44px', gap: 1, alignItems: 'start' }}>
            <SelectDropdown
              id="sub-industry"
              label="Sub Industry"
              required
              options={subIndustryOptions}
              value={getSelectedOption(subIndustryOptions, field.value, company?.subIndustry_Name)}
              onChange={(opt) => field.onChange(opt ? (opt.value as number) : null)}
              error={errors.subIndustry_Id?.message}
              isLoading={subIndustryLoading}
              disabled={!watchedIndustryId}
              placeholder={watchedIndustryId ? 'Select Sub Industry' : 'Select industry first'}
            />
            <Tooltip title={watchedIndustryId ? 'Add Sub Industry' : 'Select industry first'}>
              <span>
                <IconButton
                  color="primary"
                  aria-label="Add sub industry"
                  disabled={!watchedIndustryId}
                  onClick={() => setAddSubIndustryOpen(true)}
                  sx={{ mt: '29px', width: 44, height: 44, border: '1px solid #f36b3a', borderRadius: '12px' }}
                >
                  <Add />
                </IconButton>
              </span>
            </Tooltip>
          </Box>
        )}
      />
      <TextInput
        id="mobile-no"
        label="Mobile No"
        required
        error={errors.mobile_No?.message}
        placeholder="Enter mobile number"
        inputProps={{ inputMode: 'numeric', pattern: '[0-9]*', maxLength: 10 }}
        fieldProps={{
          ...mobileField,
          onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
            event.target.value = event.target.value.replace(/\D/g, '').slice(0, 10);
            mobileField.onChange(event);
          },
        }}
      />
      <TextInput id="alternate-mobile-no" label="Alternate Mobile No" error={errors.alternate_Mobile_No?.message} placeholder="Enter alternate mobile number" fieldProps={register('alternate_Mobile_No')} />
      <TextInput id="company-email" label="Email" required type="email" error={errors.email?.message} placeholder="name@example.com" fieldProps={register('email')} />
      <TextInput id="website" label="Website" error={errors.website?.message} placeholder="https://example.com" fieldProps={register('website')} />
      <TextInput id="gst-no" label="GST No" error={errors.gst_No?.message} placeholder="Enter GST number" fieldProps={register('gst_No')} />
      <Controller
        name="country"
        control={control}
        render={({ field }) => (
          <SelectDropdown
            id="country"
            label="Country"
            required
            options={countryDropdown.options}
            value={getSelectedNumberOption(countryDropdown.options, field.value)}
            onChange={(opt) => {
              const nextCountry = opt ? Number(opt.value) : null;
              field.onChange(nextCountry);
              setValue('state_Id', null, { shouldValidate: true });
              setValue('city', null, { shouldValidate: true });
              setStateOptions([]);
              setCityOptions([]);
              loadStates(nextCountry);
            }}
            error={errors.country?.message}
            isLoading={countryDropdown.loading}
            placeholder="Select Country"
          />
        )}
      />
      <Controller
        name="state_Id"
        control={control}
        render={({ field }) => (
          <SelectDropdown
            id="state"
            label="State"
            required
            options={stateOptions}
            value={getSelectedNumberOption(stateOptions, field.value)}
            onChange={(opt) => {
              const nextState = opt ? Number(opt.value) : null;
              field.onChange(nextState);
              setValue('city', null, { shouldValidate: true });
              setCityOptions([]);
              loadCities(watchedCountry, nextState);
            }}
            error={errors.state_Id?.message}
            isLoading={stateLoading}
            disabled={!watchedCountry}
            placeholder={watchedCountry ? 'Select State' : 'Select country first'}
          />
        )}
      />
      <Controller
        name="city"
        control={control}
        render={({ field }) => (
          <SelectDropdown
            id="city"
            label="City"
            required
            options={cityOptions}
            value={getSelectedNumberOption(cityOptions, field.value)}
            onChange={(opt) => field.onChange(opt ? Number(opt.value) : null)}
            error={errors.city?.message}
            isLoading={cityLoading}
            disabled={!watchedCountry || !watchedState}
            placeholder={watchedState ? 'Select City' : 'Select state first'}
          />
        )}
      />
      <TextInput id="address" label="Address" fullWidth multiline rows={2} error={errors.address?.message} placeholder="Enter address" fieldProps={register('address')} />
      <TextInput id="remarks" label="Remarks" fullWidth multiline rows={2} error={errors.remarks?.message} placeholder="Enter remarks" fieldProps={register('remarks')} />
      <Controller
        name="isActive"
        control={control}
        render={({ field }) => (
          <FormField id="company-active" label="Status" fullWidth>
            <FormControlLabel
              control={<Switch checked={field.value} onChange={(e) => field.onChange(e.target.checked)} color="primary" />}
              label="Active"
            />
          </FormField>
        )}
      />
      <IndustryQuickAddModal
        open={addIndustryOpen}
        title="Add Industry"
        label="Industry"
        parentId={0}
        onClose={() => setAddIndustryOpen(false)}
        onCreated={async (created) => {
          setAddIndustryOpen(false);
          industryDropdown.reset();
          await industryDropdown.load();
          setValue('industry_Id', created.id || null, { shouldValidate: true });
          setValue('subIndustry_Id', null, { shouldValidate: true });
          await loadSubIndustries(created.id || null);
        }}
      />
      <IndustryQuickAddModal
        open={addSubIndustryOpen}
        title="Add Sub Industry"
        label="Sub Industry"
        parentId={watchedIndustryId || 0}
        onClose={() => setAddSubIndustryOpen(false)}
        onCreated={async (created) => {
          setAddSubIndustryOpen(false);
          await loadSubIndustries(watchedIndustryId, created.id || null);
        }}
      />
    </FormModal>
  );
}

function IndustryQuickAddModal({
  open,
  title,
  label,
  parentId,
  onClose,
  onCreated,
}: {
  open: boolean;
  title: string;
  label: string;
  parentId: number;
  onClose: () => void;
  onCreated: (created: { id: number }) => void | Promise<void>;
}) {
  const { register, handleSubmit, formState: { errors }, reset } = useForm<{ name: string }>({
    resolver: yupResolver(yup.object({ name: yup.string().trim().required(`${label} is required`) })) as any,
    defaultValues: { name: '' },
  });

  useEffect(() => {
    if (open) reset({ name: '' });
  }, [open, reset]);

  const saveMutation = useMutation({
    mutationFn: (data: { name: string }) => industryApi.add({ id: 0, parent_Id: parentId, name: data.name, isActive: true } as Partial<Industry>),
    onSuccess: async (response) => {
      if (!response.isSuccess) {
        toast.error(response.message || 'Save failed');
        return;
      }
      toast.success(response.message || `${label} created successfully`);
      await onCreated({ id: Number(response.data || 0) });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  return (
    <FormModal
      open={open}
      title={title}
      onClose={saveMutation.isPending ? () => {} : onClose}
      maxWidth="sm"
      onSubmit={handleSubmit((values) => saveMutation.mutate(values))}
      isSubmitting={saveMutation.isPending}
    >
      <TextInput
        id="quick-industry-name"
        label={label}
        required
        fullWidth
        placeholder={`Enter ${label.toLowerCase()}`}
        error={errors.name?.message}
        fieldProps={{
          ...register('name'),
          disabled: saveMutation.isPending,
        }}
      />
    </FormModal>
  );
}
