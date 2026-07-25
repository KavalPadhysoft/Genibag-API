import React, { useState, useCallback } from 'react';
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
  FormControlLabel,
  MenuItem,
  Select,
  Switch,
  Alert,
  Chip,
  CircularProgress,
  Divider,
  Paper,
} from '@mui/material';
import {
  Add,
  ArrowDownward,
  ArrowUpward,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  CloudUpload,
  Close,
  Delete,
  Edit,
  FirstPage,
  InsertDriveFile,
  LastPage,
  Search,
  Visibility,
  Business,
  CalendarMonth,
  Description,
  Download,
  LocationOn,
  Payments,
  School,
  WorkOutline,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState, ErrorState, TableSkeleton } from '@/components/common/States';
import { DeleteConfirmationDialog } from '@/components/dialogs/DeleteConfirmationDialog';
import { ReusableModal } from '@/components/common/ReusableModal';
import { FormField, FormModal, SelectDropdown, TextInput } from '@/components/forms';
import { jobOpeningApi } from '@/api/jobOpeningApi';
import { dropdownApi } from '@/api/masterApi';
import axiosClient, { getErrorMessage } from '@/api/axiosClient';
import type { JobOpening, JobOpeningFormData } from '@/types/jobOpening';
import type { PagedResult } from '@/types/api';
import toast from 'react-hot-toast';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { SearchableSelect, useAsyncSelect } from '@/components/common/SearchableSelect';
import type { SelectOption } from '@/components/common/SearchableSelect';

const jobOpeningSchema = yup.object({
  id: yup.number().default(0),
  clientCompany_Id: yup.number().transform((val, orig) => (orig === '' || orig === 0 ? null : val)).nullable().required('Client company is required').moreThan(0, 'Client company is required'),
  job_Title: yup.string().trim().required('Job title is required').max(150, 'Job title cannot exceed 150 characters'),
  department: yup.string().trim().required('Department is required'),
  no_Of_Vacancies: yup.number().transform((val, orig) => (orig === '' ? null : val)).nullable().required('Number of vacancies is required').min(1, 'Must be at least 1'),
  full_fill_no: yup.number().transform((val, orig) => (orig === '' ? 0 : val)).nullable().default(0).min(0, 'Fulfilled vacancies cannot be negative').test('fulfilled-lte-vacancies', 'Fulfilled vacancies cannot exceed number of vacancies.', function (value) {
    const vacancies = this.parent.no_Of_Vacancies;
    return (value ?? 0) <= (vacancies ?? 0);
  }),
  job_Location: yup.string().trim().max(150, 'Job location cannot exceed 150 characters').default(''),
  work_Mode: yup.string().default(''),
  employment_Type: yup.string().default(''),
  experience_Min: yup.number().transform((val, orig) => (orig === '' ? null : val)).nullable().required('Minimum experience is required').moreThan(0, 'Minimum experience must be greater than 0'),
  experience_Max: yup.number().transform((val, orig) => (orig === '' ? null : val)).nullable().required('Maximum experience is required').moreThan(0, 'Maximum experience must be greater than 0').min(yup.ref('experience_Min'), 'Maximum experience cannot be less than minimum experience'),
  salary_Min_LPA: yup.number().transform((val, orig) => (orig === '' ? null : val)).nullable().required('Minimum salary is required').moreThan(0, 'Minimum salary must be greater than 0'),
  salary_Max_LPA: yup.number().transform((val, orig) => (orig === '' ? null : val)).nullable().required('Maximum salary is required').moreThan(0, 'Maximum salary must be greater than 0').min(yup.ref('salary_Min_LPA'), 'Maximum salary cannot be less than minimum salary'),
  qualification: yup.string().trim().required('Qualification is required'),
  required_Skills_Id: yup.number().transform((val, orig) => (orig === '' || orig === 0 ? null : val)).nullable().required('Key skill is required').moreThan(0, 'Key skill is required'),
  required_Sub_Skills_Id: yup.string().trim().required('Sub skills are required'),
  job_Description: yup.string().max(1000, 'Job description cannot exceed 1000 characters').default(''),
  jobDescriptionFile: yup.mixed<File>().nullable().default(null).test('file-type', 'Only PDF, DOC, and DOCX files are allowed.', (value) => {
    if (!value) return true;
    const extension = value.name.split('.').pop()?.toLowerCase();
    return ['pdf', 'doc', 'docx'].includes(extension || '');
  }).test('file-size', 'File size cannot exceed 10 MB.', (value) => {
    if (!value) return true;
    return value.size <= 10 * 1024 * 1024;
  }),
  opening_Date: yup.string().nullable().required('Opening date is required'),
  closing_Date: yup.string().nullable().required('Closing date is required').test('closing-after-opening', 'Closing date must be on or after opening date.', function (value) {
    return !value || !this.parent.opening_Date || value >= this.parent.opening_Date;
  }),
  priority: yup.string().default(''),
  status: yup.string().trim().required('Status is required'),
  remarks: yup.string().max(500, 'Remarks cannot exceed 500 characters').default(''),
  is_Active: yup.boolean().default(true),
});

interface JobOpeningFormValues {
  id: number;
  clientCompany_Id: number | null;
  job_Title: string;
  department: string;
  no_Of_Vacancies: number | null;
  full_fill_no: number | null;
  job_Location: string;
  work_Mode: string;
  employment_Type: string;
  experience_Min: number | null;
  experience_Max: number | null;
  salary_Min_LPA: number | null;
  salary_Max_LPA: number | null;
  qualification: string;
  required_Skills_Id: number | null;
  required_Sub_Skills_Id: string;
  job_Description: string;
  jobDescriptionFile: File | null;
  opening_Date: string | null;
  closing_Date: string | null;
  priority: string;
  status: string;
  remarks: string;
  is_Active: boolean;
}

const tableHeaderStyle: React.CSSProperties = {
  textAlign: 'left',
  padding: '12px 16px',
  borderBottom: '2px solid #e0e0e0',
  fontWeight: 600,
  fontSize: '0.875rem',
  background: '#f8f9fa',
};

const tableCellStyle: React.CSSProperties = {
  padding: '12px 16px',
  fontSize: '0.875rem',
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

export function JobStatusText({ status }: { status: string | null | undefined }) {
  const value = status || '-';
  const normalized = value.toLowerCase().replace(/\s+/g, '');
  const isOpen = normalized === 'open';
  const isInProcess = normalized === 'inprocess' || normalized === 'inprogress';

  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        minHeight: 26,
        px: 1.25,
        borderRadius: '8px',
        fontSize: '0.75rem',
        fontWeight: 600,
        bgcolor: isOpen ? 'rgba(76, 175, 80, 0.1)' : isInProcess ? 'rgba(255, 152, 0, 0.12)' : 'rgba(148, 163, 184, 0.12)',
        color: isOpen ? 'success.dark' : isInProcess ? 'warning.dark' : 'text.secondary',
        border: '1px solid',
        borderColor: isOpen ? 'rgba(76, 175, 80, 0.2)' : isInProcess ? 'rgba(255, 152, 0, 0.22)' : 'rgba(148, 163, 184, 0.22)',
      }}
    >
      {value}
    </Box>
  );
}

function formatFileSize(size: number) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function JobDescriptionUpload({
  file,
  existingFileName,
  existingDownloadUrl,
  error,
  onFileSelect,
  onRemoveExisting,
}: {
  file: File | null;
  existingFileName?: string;
  existingDownloadUrl?: string;
  error?: string;
  onFileSelect: (file: File | null) => void;
  onRemoveExisting: () => void;
}) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const [localError, setLocalError] = React.useState('');

  const selectedName = file?.name || existingFileName || '';
  const selectedSize = file ? formatFileSize(file.size) : '';

  const handleFile = (nextFile: File | null) => {
    setLocalError('');
    if (!nextFile) {
      onFileSelect(null);
      if (inputRef.current) inputRef.current.value = '';
      return;
    }

    const extension = nextFile.name.split('.').pop()?.toLowerCase();
    if (!extension || !['pdf', 'doc', 'docx'].includes(extension)) {
      setLocalError('Only PDF, DOC, and DOCX files are allowed.');
      if (inputRef.current) inputRef.current.value = '';
      return;
    }

    if (nextFile.size > 10 * 1024 * 1024) {
      setLocalError('File size cannot exceed 10 MB.');
      if (inputRef.current) inputRef.current.value = '';
      return;
    }

    onFileSelect(nextFile);
  };

  return (
    <Box>
      <Box
        role="button"
        tabIndex={0}
        aria-label="Upload job description file"
        onClick={() => inputRef.current?.click()}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragEnter={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          setIsDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          handleFile(event.dataTransfer.files?.[0] || null);
        }}
        sx={{
          width: '100%',
          minHeight: selectedName ? 132 : 180,
          p: { xs: 2, sm: 2.5 },
          border: '1px dashed',
          borderColor: error || localError ? 'error.main' : isDragging ? '#F97316' : '#D1D5DB',
          borderRadius: '12px',
          bgcolor: '#FAFAFA',
          boxShadow: '0 1px 2px rgba(16, 24, 40, 0.05)',
          cursor: 'pointer',
          transition: 'background-color 160ms ease, border-color 160ms ease, box-shadow 160ms ease',
          '&:hover': {
            bgcolor: '#f5f5f5',
            borderColor: '#F97316',
          },
          '&:focus-visible': {
            outline: 'none',
            borderColor: '#F97316',
            boxShadow: '0 0 0 3px rgba(249, 115, 22, 0.16)',
          },
        }}
      >
        <input
          ref={inputRef}
          hidden
          type="file"
          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={(event) => handleFile(event.target.files?.[0] || null)}
        />

        {selectedName ? (
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ xs: 'flex-start', sm: 'center' }} justifyContent="space-between">
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
              <Box sx={{ width: 44, height: 44, borderRadius: '10px', bgcolor: '#fff7ed', color: '#F97316', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <InsertDriveFile />
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography fontWeight={700} sx={{ color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {selectedName}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {selectedSize || 'Existing uploaded file'}
                </Typography>
              </Box>
            </Stack>
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
              <Stack direction="row" spacing={0.5} alignItems="center" sx={{ color: 'success.dark', fontSize: '0.85rem', fontWeight: 700 }}>
                <CheckCircle fontSize="small" />
                <span>Uploaded</span>
              </Stack>
              {existingDownloadUrl && !file && (
                <Button size="small" onClick={(event) => {
                  event.stopPropagation();
                  event.preventDefault();
                  axiosClient.get(existingDownloadUrl, { responseType: 'blob' }).then((response) => {
                    const contentType = String(response.headers['content-type'] || 'application/octet-stream');
                    if (contentType.includes('text/html') || contentType.includes('application/json')) {
                      throw new Error('The server did not return the requested document.');
                    }
                    const blob = new Blob([response.data], { type: contentType });
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = existingFileName || 'job-description';
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
                  }).catch((downloadError) => {
                    toast.error(getErrorMessage(downloadError));
                  });
                }}>
                  Download
                </Button>
              )}
              <Button size="small" variant="outlined" onClick={(event) => { event.stopPropagation(); inputRef.current?.click(); }}>
                Replace
              </Button>
              <Button size="small" color="error" startIcon={<Close />} onClick={(event) => {
                event.stopPropagation();
                if (file) handleFile(null);
                else onRemoveExisting();
              }}>
                Remove
              </Button>
            </Stack>
          </Stack>
        ) : (
          <Stack spacing={1} alignItems="center" textAlign="center" sx={{ py: 1 }}>
            <Box sx={{ width: 54, height: 54, borderRadius: '50%', bgcolor: '#fff7ed', color: '#F97316', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CloudUpload />
            </Box>
            <Typography fontWeight={800} sx={{ color: '#111827' }}>
              Upload Job Description
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Drag & drop your file here or click to browse
            </Typography>
            <Typography variant="caption" color="text.secondary">
              PDF, DOC, DOCX only. Maximum file size: 10 MB
            </Typography>
          </Stack>
        )}
      </Box>
      {(localError || error) && (
        <Typography variant="caption" color="error" sx={{ display: 'block', mt: 0.75 }}>
          {localError || error}
        </Typography>
      )}
    </Box>
  );
}

export default function JobOpeningsPage() {
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState('job_Title');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [modalOpen, setModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<JobOpening | null>(null);
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; job: JobOpening | null }>({
    open: false,
    job: null,
  });
  const listQueryKey = ['jobOpenings', page, pageSize, search, sortField, sortOrder] as const;

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: listQueryKey,
    queryFn: async () => {
      const response = await jobOpeningApi.getAll({ page, pageSize, search, sortField, sortOrder });
      return response.data as PagedResult<JobOpening>;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => jobOpeningApi.delete(id),
    onSuccess: (response) => {
      if (!response.isSuccess) {
        toast.error(response.message || 'Delete failed');
        return;
      }
      queryClient.invalidateQueries({ queryKey: ['jobOpenings'] });
      toast.success(response.message || 'Job opening deleted successfully');
      setDeleteDialog({ open: false, job: null });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });

  const handleAdd = () => {
    setSelectedJob(null);
    setModalOpen(true);
  };

  const handleEdit = (job: JobOpening) => {
    setSelectedJob(job);
    setModalOpen(true);
  };

  const handleView = (job: JobOpening) => {
    setSelectedJob(job);
    setViewModalOpen(true);
  };

  const handleDelete = (job: JobOpening) => {
    setDeleteDialog({ open: true, job });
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
    <Box>
      <PageHeader
        title="Job Openings"
        subtitle="Manage job opening records"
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
            placeholder="Search job openings..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            sx={{ minWidth: { xs: '100%', sm: 300 } }}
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
        <TableSkeleton rows={5} columns={8} />
      ) : error ? (
        <ErrorState onRetry={() => refetch()} />
      ) : !data?.data?.length ? (
        <EmptyState
          title="No job openings found"
          description="Create your first job opening to get started."
          action={
            <Button variant="contained" startIcon={<Add />} onClick={handleAdd}>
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
                <th style={sortField === 'job_Title' ? sortableHeaderStyle : tableHeaderStyle} onClick={() => handleSort('job_Title')}>
                  Job Title<SortIcon field="job_Title" sortField={sortField} sortOrder={sortOrder} />
                </th>
                <th style={sortField === 'clientCompanyName' ? sortableHeaderStyle : tableHeaderStyle} onClick={() => handleSort('clientCompanyName')}>
                  Company<SortIcon field="clientCompanyName" sortField={sortField} sortOrder={sortOrder} />
                </th>
                <th style={sortField === 'job_Location' ? sortableHeaderStyle : tableHeaderStyle} onClick={() => handleSort('job_Location')}>
                  Location<SortIcon field="job_Location" sortField={sortField} sortOrder={sortOrder} />
                </th>
                <th style={sortField === 'no_Of_Vacancies' ? sortableHeaderStyle : tableHeaderStyle} onClick={() => handleSort('no_Of_Vacancies')}>
                  Vacancies<SortIcon field="no_Of_Vacancies" sortField={sortField} sortOrder={sortOrder} />
                </th>
                <th style={tableHeaderStyle}>Experience</th>
                <th style={sortField === 'Status' ? sortableHeaderStyle : tableHeaderStyle} onClick={() => handleSort('Status')}>
                  Status<SortIcon field="Status" sortField={sortField} sortOrder={sortOrder} />
                </th>
                <th style={sortField === 'is_Active' ? sortableHeaderStyle : tableHeaderStyle} onClick={() => handleSort('is_Active')}>
                  Active<SortIcon field="is_Active" sortField={sortField} sortOrder={sortOrder} />
                </th>
                <th style={{ ...tableHeaderStyle, textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.data.map((job, index) => (
                <tr key={job.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={{ ...tableCellStyle, textAlign: 'center' }}>{(page - 1) * pageSize + index + 1}</td>
                  <td style={{ ...tableCellStyle, fontWeight: 500 }}>{job.job_Title}</td>
                  <td style={tableCellStyle}>{job.clientCompanyName || '-'}</td>
                  <td style={tableCellStyle}>{job.job_Location || '-'}</td>
                  <td style={tableCellStyle}>{job.no_Of_Vacancies}</td>
                  <td style={tableCellStyle}>
                    {job.experience_Min != null && job.experience_Max != null
                      ? `${job.experience_Min} - ${job.experience_Max} yrs`
                      : job.experience_Min != null
                        ? `${job.experience_Min}+ yrs`
                        : '-'}
                  </td>
                  <td style={tableCellStyle}>
                    <JobStatusText status={job.status_Text || job.status} />
                  </td>
                  <td style={tableCellStyle}>
                    <StatusBadge isActive={job.is_Active} />
                  </td>
                  <td style={{ ...tableCellStyle, textAlign: 'center' }}>
                    <Stack direction="row" spacing={0.5} justifyContent="center">
                      <Tooltip title="View">
                        <IconButton size="small" onClick={() => handleView(job)} color="info">
                          <Visibility fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit">
                        <IconButton size="small" onClick={() => handleEdit(job)} color="primary" aria-label={`Edit ${job.job_Title}`}>
                          <Edit fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton size="small" onClick={() => handleDelete(job)} color="error" aria-label={`Delete ${job.job_Title}`}>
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
                Showing {startRecord} to {endRecord} of {totalRecords} job openings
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

      <JobOpeningFormModal
        open={modalOpen}
        job={selectedJob}
        onClose={() => { setModalOpen(false); setSelectedJob(null); }}
        onSuccess={async () => {
          setModalOpen(false);
          setSelectedJob(null);
          await queryClient.invalidateQueries({ queryKey: listQueryKey, exact: true });
          await queryClient.refetchQueries({ queryKey: listQueryKey, exact: true, type: 'active' });
        }}
      />

      <ViewJobOpeningModal
        open={viewModalOpen}
        job={selectedJob}
        onClose={() => { setViewModalOpen(false); setSelectedJob(null); }}
      />

      <DeleteConfirmationDialog
        open={deleteDialog.open}
        title="Delete Job Opening"
        itemName={deleteDialog.job?.job_Title || ''}
        onConfirm={() => deleteDialog.job && deleteMutation.mutate(deleteDialog.job.id)}
        onCancel={() => setDeleteDialog({ open: false, job: null })}
        isLoading={deleteMutation.isPending}
      />
    </Box>
  );
}

function JobOpeningFormModal({
  open,
  job,
  onClose,
  onSuccess,
}: {
  open: boolean;
  job: JobOpening | null;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
}) {
  const isEdit = !!job;

  const clientCompanyDropdown = useAsyncSelect(
    useCallback(() => dropdownApi.getClientCompanyDropdown(), []),
    useCallback((item: any) => ({ label: item.company_Name, value: item.id }), []),
  );

  const keySkillsDropdown = useAsyncSelect(
    useCallback(() => dropdownApi.getKeySkillsDropdown(), []),
    useCallback((item: any) => ({ label: item.skill, value: item.id }), []),
  );

  const workModeDropdown = useAsyncSelect(
    useCallback(() => dropdownApi.getLovMaster('Work_Mode'), []),
    useCallback((item: any) => ({ label: item.name, value: item.code }), []),
  );

  const employmentTypeDropdown = useAsyncSelect(
    useCallback(() => dropdownApi.getLovMaster('Employment_Type'), []),
    useCallback((item: any) => ({ label: item.name, value: item.code }), []),
  );

  const priorityDropdown = useAsyncSelect(
    useCallback(() => dropdownApi.getLovMaster('Priority'), []),
    useCallback((item: any) => ({ label: item.name, value: item.code }), []),
  );

  const statusDropdown = useAsyncSelect(
    useCallback(() => dropdownApi.getLovMaster('Status'), []),
    useCallback((item: any) => ({ label: item.name, value: item.code }), []),
  );

  const [subSkillsOptions, setSubSkillsOptions] = useState<SelectOption[]>([]);
  const [subSkillsLoading, setSubSkillsLoading] = useState(false);
  const [removeExistingFile, setRemoveExistingFile] = useState(false);

  const { register, handleSubmit, formState: { errors }, reset, watch, setValue, control } = useForm<JobOpeningFormValues>({
    resolver: yupResolver(jobOpeningSchema) as any,
    defaultValues: {
      id: 0,
      clientCompany_Id: null,
      job_Title: '',
      department: '',
      no_Of_Vacancies: 0,
      full_fill_no: 0,
      job_Location: '',
      work_Mode: '',
      employment_Type: '',
      experience_Min: null,
      experience_Max: null,
      salary_Min_LPA: null,
      salary_Max_LPA: null,
      qualification: '',
      required_Skills_Id: null,
      required_Sub_Skills_Id: '',
      job_Description: '',
      jobDescriptionFile: null,
      opening_Date: null,
      closing_Date: null,
      priority: '',
      status: '',
      remarks: '',
      is_Active: true,
    },
  });

  const watchedSkillId = watch('required_Skills_Id');

  const getSelectedOption = (options: SelectOption[], value: unknown): SelectOption | null => {
    if (value === null || value === undefined || value === '') return null;
    return options.find((option) => String(option.value) === String(value)) || null;
  };

  React.useEffect(() => {
    if (open) {
      clientCompanyDropdown.load();
      keySkillsDropdown.load();
      workModeDropdown.load();
      employmentTypeDropdown.load();
      priorityDropdown.load();
      statusDropdown.load();

      if (job) {
        setRemoveExistingFile(false);
        reset({
          id: job.id,
          clientCompany_Id: job.clientCompany_Id,
          job_Title: job.job_Title,
          department: job.department,
          no_Of_Vacancies: job.no_Of_Vacancies,
          full_fill_no: job.full_fill_no || 0,
          job_Location: job.job_Location,
          work_Mode: job.work_Mode,
          employment_Type: job.employment_Type,
          experience_Min: job.experience_Min,
          experience_Max: job.experience_Max,
          salary_Min_LPA: job.salary_Min_LPA,
          salary_Max_LPA: job.salary_Max_LPA,
          qualification: job.qualification,
          required_Skills_Id: job.required_Skills_Id,
          required_Sub_Skills_Id: job.required_Sub_Skills_Id,
          job_Description: job.job_Description,
          jobDescriptionFile: null,
          opening_Date: job.opening_Date ? job.opening_Date.split('T')[0] : null,
          closing_Date: job.closing_Date ? job.closing_Date.split('T')[0] : null,
          priority: job.priority,
          status: job.status,
          remarks: job.remarks,
          is_Active: job.is_Active,
        });
      } else {
        setRemoveExistingFile(false);
        reset({
          id: 0,
          clientCompany_Id: null,
          job_Title: '',
          department: '',
          no_Of_Vacancies: 0,
          full_fill_no: 0,
          job_Location: '',
          work_Mode: '',
          employment_Type: '',
          experience_Min: null,
          experience_Max: null,
          salary_Min_LPA: null,
          salary_Max_LPA: null,
          qualification: '',
          required_Skills_Id: null,
          required_Sub_Skills_Id: '',
          job_Description: '',
          jobDescriptionFile: null,
          opening_Date: null,
          closing_Date: null,
          priority: '',
          status: '',
          remarks: '',
          is_Active: true,
        });
      }
    }
  }, [open, job]);

  React.useEffect(() => {
    if (watchedSkillId) {
      setSubSkillsLoading(true);
      dropdownApi.getSubSkillsDropdown(watchedSkillId as number)
        .then((response) => {
          const items = response?.data || [];
          setSubSkillsOptions(items.map((s: any) => ({ label: s.skill, value: s.id })));
        })
        .catch(() => {
          setSubSkillsOptions([]);
        })
        .finally(() => {
          setSubSkillsLoading(false);
        });
    } else {
      setSubSkillsOptions([]);
    }
  }, [watchedSkillId]);

  const saveMutation = useMutation({
    mutationFn: (data: JobOpeningFormData) => jobOpeningApi.add(data),
    onSuccess: async (response) => {
      if (!response.isSuccess) {
        toast.error(response.message || 'Save failed');
        return;
      }
      toast.success(response.message || `Job opening ${isEdit ? 'updated' : 'created'} successfully`);
      await onSuccess();
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });

  const onSubmit = (data: any) => {
    saveMutation.mutate({
      id: data.id || 0,
      clientCompany_Id: data.clientCompany_Id,
      job_Title: data.job_Title,
      department: data.department || '',
      no_Of_Vacancies: data.no_Of_Vacancies,
      full_fill_no: data.full_fill_no || 0,
      job_Location: data.job_Location || '',
      work_Mode: data.work_Mode || '',
      employment_Type: data.employment_Type || '',
      experience_Min: data.experience_Min || null,
      experience_Max: data.experience_Max || null,
      salary_Min_LPA: data.salary_Min_LPA || null,
      salary_Max_LPA: data.salary_Max_LPA || null,
      qualification: data.qualification || '',
      required_Skills_Id: data.required_Skills_Id || null,
      required_Sub_Skills_Id: data.required_Sub_Skills_Id || '',
      job_Description: data.job_Description || '',
      jobDescriptionFile: data.jobDescriptionFile || null,
      removeJobDescriptionFile: removeExistingFile,
      opening_Date: data.opening_Date || null,
      closing_Date: data.closing_Date || null,
      priority: data.priority || '',
      status: data.status || '',
      remarks: data.remarks || '',
      is_Active: data.is_Active ?? true,
    });
  };

  return (
    <FormModal
      open={open}
      title={isEdit ? 'Edit Job Opening' : 'Add Job Opening'}
      onClose={onClose}
      maxWidth="lg"
      onSubmit={handleSubmit(onSubmit)}
      isSubmitting={saveMutation.isPending}
    >
      <Controller
        name="clientCompany_Id"
        control={control}
        render={({ field }) => (
          <SelectDropdown
            id="job-client-company"
            label="Client Company"
            required
            options={clientCompanyDropdown.options}
            value={getSelectedOption(clientCompanyDropdown.options, field.value)}
            onChange={(opt) => field.onChange(opt ? (opt.value as number) : null)}
            error={errors.clientCompany_Id?.message}
            isLoading={clientCompanyDropdown.loading}
            placeholder="Select Company"
          />
        )}
      />
      <TextInput id="job-title" label="Job Title" required error={errors.job_Title?.message} placeholder="Enter job title" fieldProps={register('job_Title')} />
      <TextInput id="department" label="Department" required error={errors.department?.message} placeholder="Enter department" fieldProps={register('department')} />
      <TextInput id="vacancies" label="No. of Vacancies" required type="number" error={errors.no_Of_Vacancies?.message} placeholder="Enter vacancies" fieldProps={register('no_Of_Vacancies')} />
      <TextInput id="fulfilled-vacancies" label="Fulfilled Vacancies" type="number" error={errors.full_fill_no?.message} placeholder="0" fieldProps={register('full_fill_no')} />
      <TextInput id="job-location" label="Job Location" error={errors.job_Location?.message} placeholder="Enter job location" fieldProps={register('job_Location')} />
      <Controller
        name="work_Mode"
        control={control}
        render={({ field }) => (
          <SelectDropdown
            id="work-mode"
            label="Work Mode"
            options={workModeDropdown.options}
            value={getSelectedOption(workModeDropdown.options, field.value)}
            onChange={(opt) => field.onChange(opt ? (opt.value as string) : '')}
            error={errors.work_Mode?.message}
            isLoading={workModeDropdown.loading}
            placeholder="Select Work Mode"
          />
        )}
      />
      <Controller
        name="employment_Type"
        control={control}
        render={({ field }) => (
          <SelectDropdown
            id="employment-type"
            label="Employment Type"
            options={employmentTypeDropdown.options}
            value={getSelectedOption(employmentTypeDropdown.options, field.value)}
            onChange={(opt) => field.onChange(opt ? (opt.value as string) : '')}
            error={errors.employment_Type?.message}
            isLoading={employmentTypeDropdown.loading}
            placeholder="Select Employment Type"
          />
        )}
      />
      <TextInput id="min-experience" label="Min Experience (yrs)" required type="number" error={errors.experience_Min?.message} placeholder="Enter minimum experience" fieldProps={register('experience_Min')} />
      <TextInput id="max-experience" label="Max Experience (yrs)" required type="number" error={errors.experience_Max?.message} placeholder="Enter maximum experience" fieldProps={register('experience_Max')} />
      <TextInput id="min-salary" label="Min Salary (LPA)" required type="number" error={errors.salary_Min_LPA?.message} placeholder="Enter minimum salary" fieldProps={register('salary_Min_LPA')} />
      <TextInput id="max-salary" label="Max Salary (LPA)" required type="number" error={errors.salary_Max_LPA?.message} placeholder="Enter maximum salary" fieldProps={register('salary_Max_LPA')} />
      <TextInput id="qualification" label="Qualification" required error={errors.qualification?.message} placeholder="Enter qualification" fieldProps={register('qualification')} />
      <Controller
        name="required_Skills_Id"
        control={control}
        render={({ field }) => (
          <SelectDropdown
            id="required-skill"
            label="Key Skill"
            required
            options={keySkillsDropdown.options}
            value={getSelectedOption(keySkillsDropdown.options, field.value)}
            onChange={(opt) => {
              field.onChange(opt ? (opt.value as number) : null);
              setValue('required_Sub_Skills_Id', '');
            }}
            error={errors.required_Skills_Id?.message}
            isLoading={keySkillsDropdown.loading}
            placeholder="Select Skill"
          />
        )}
      />
      <Controller
        name="required_Sub_Skills_Id"
        control={control}
        render={({ field }) => {
          const selectedValues = field.value ? String(field.value).split(',').filter(Boolean) : [];
          const selectedOptions = subSkillsOptions.filter((option) => selectedValues.includes(String(option.value)));

          return (
            <FormField id="required-sub-skills" label="Sub Skills" required fullWidth error={errors.required_Sub_Skills_Id?.message}>
              <SearchableSelect
                id="required-sub-skills"
                options={subSkillsOptions}
                value={selectedOptions as any}
                onChange={(opt) => {
                  if (Array.isArray(opt)) {
                    field.onChange(opt.map((option) => option.value).join(','));
                    return;
                  }
                  field.onChange(opt ? String(opt.value) : '');
                }}
                error={undefined}
                hasError={!!errors.required_Sub_Skills_Id}
                isLoading={subSkillsLoading}
                isMulti
                isClearable
                placeholder={watchedSkillId ? 'Select Sub Skills' : 'Select key skill first'}
                disabled={!watchedSkillId}
              />
            </FormField>
          );
        }}
      />
      <TextInput id="opening-date" label="Opening Date" required type="date" error={errors.opening_Date?.message} fieldProps={register('opening_Date')} />
      <TextInput id="closing-date" label="Closing Date" required type="date" error={errors.closing_Date?.message} fieldProps={register('closing_Date')} />
      <Controller
        name="priority"
        control={control}
        render={({ field }) => (
          <SelectDropdown
            id="priority"
            label="Priority"
            options={priorityDropdown.options}
            value={getSelectedOption(priorityDropdown.options, field.value)}
            onChange={(opt) => field.onChange(opt ? (opt.value as string) : '')}
            error={errors.priority?.message}
            isLoading={priorityDropdown.loading}
            placeholder="Select Priority"
          />
        )}
      />
      <Controller
        name="status"
        control={control}
        render={({ field }) => (
          <SelectDropdown
            id="job-status"
            label="Status"
            required
            options={statusDropdown.options}
            value={getSelectedOption(statusDropdown.options, field.value)}
            onChange={(opt) => field.onChange(opt ? (opt.value as string) : '')}
            error={errors.status?.message}
            isLoading={statusDropdown.loading}
            placeholder="Select Status"
          />
        )}
      />
      <TextInput id="job-description" label="Job Description" fullWidth multiline rows={4} error={errors.job_Description?.message} placeholder="Enter job description" fieldProps={register('job_Description')} />
      <Controller
        name="jobDescriptionFile"
        control={control}
        render={({ field }) => (
          <FormField id="job-description-file" label="Job Description File" fullWidth error={errors.jobDescriptionFile?.message as string | undefined}>
            <JobDescriptionUpload
              file={field.value}
              existingFileName={removeExistingFile ? undefined : job?.job_Description_File_Name}
              existingDownloadUrl={!removeExistingFile && job?.hasJobDescriptionFile ? jobOpeningApi.getFileUrl(job.id) : undefined}
              error={errors.jobDescriptionFile?.message as string | undefined}
              onFileSelect={(file) => {
                field.onChange(file);
                if (file) setRemoveExistingFile(false);
              }}
              onRemoveExisting={() => {
                field.onChange(null);
                setRemoveExistingFile(true);
              }}
            />
          </FormField>
        )}
      />
      <TextInput id="remarks" label="Remarks" fullWidth multiline rows={3} error={errors.remarks?.message} placeholder="Enter remarks" fieldProps={register('remarks')} />
      <Controller
        name="is_Active"
        control={control}
        render={({ field }) => (
          <FormField id="job-active" label="Status" fullWidth>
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

export function ViewJobOpeningModal({
  open,
  job,
  onClose,
}: {
  open: boolean;
  job: JobOpening | null;
  onClose: () => void;
}) {
  const [isDownloading, setIsDownloading] = useState(false);
  const detailsQuery = useQuery({
    queryKey: ['jobOpeningDetail', job?.id],
    queryFn: async ({ signal }) => {
      const response = await jobOpeningApi.getById(job!.id, signal);
      if (!response.isSuccess || !response.data) throw new Error(response.message || 'Unable to load job-opening details.');
      return response.data;
    },
    enabled: open && !!job?.id,
  });

  const details = detailsQuery.data;
  // Some deployed versions of the detail procedure do not return attachment
  // metadata yet, while the list procedure does. Preserve the selected row's
  // metadata as a fallback so an available file is never hidden.
  const attachmentFileName = details?.job_Description_File_Name || job?.job_Description_File_Name;
  const attachmentContentType = details?.job_Description_Content_Type || job?.job_Description_Content_Type;
  const hasAttachment = details?.hasJobDescriptionFile === true
    || job?.hasJobDescriptionFile === true
    || !!attachmentFileName;
  const display = (value: unknown) => value == null || String(value).trim() === '' ? 'N/A' : String(value);
  const formatDate = (value?: string | null) => {
    if (!value) return 'N/A';
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? display(value)
      : new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
  };
  const range = (min?: number | null, max?: number | null, suffix = '') => {
    if (min == null && max == null) return 'N/A';
    if (min != null && max != null) return `${min} – ${max}${suffix}`;
    return `${min ?? max}${suffix}`;
  };
  const skillValues = (value?: string | null) =>
    (value || '').split(',').map((item) => item.trim()).filter(Boolean);

  const handleDownload = async () => {
    if (!details?.id) return;
    setIsDownloading(true);
    try {
      const response = await axiosClient.get(jobOpeningApi.getFileUrl(details.id), { responseType: 'blob' });
      const contentType = String(response.headers['content-type'] || 'application/octet-stream');
      if (contentType.includes('text/html') || contentType.includes('application/json')) {
        throw new Error('The server did not return the requested document.');
      }
      const url = window.URL.createObjectURL(new Blob([response.data], { type: contentType }));
      const link = document.createElement('a');
      link.href = url;
      link.download = attachmentFileName || 'job-description';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsDownloading(false);
    }
  };

  const DetailItem = ({ label, value, icon }: { label: string; value: React.ReactNode; icon?: React.ReactNode }) => (
    <Box sx={{ display: 'flex', gap: 1.5, minWidth: 0 }}>
      {icon && <Box sx={{ color: 'primary.main', mt: 0.25, display: 'flex' }}>{icon}</Box>}
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
          {label}
        </Typography>
        <Box sx={{ mt: 0.35, color: 'text.primary', fontSize: '0.95rem', overflowWrap: 'anywhere' }}>{value}</Box>
      </Box>
    </Box>
  );

  return (
    <ReusableModal
      open={open}
      title="View Job Opening"
      onClose={onClose}
      maxWidth="md"
      actions={<Button variant="contained" onClick={onClose} sx={{ minWidth: 100 }}>Close</Button>}
    >
      {detailsQuery.isLoading ? (
        <Stack alignItems="center" justifyContent="center" spacing={2} sx={{ minHeight: 320 }}>
          <CircularProgress />
          <Typography color="text.secondary">Loading job details…</Typography>
        </Stack>
      ) : detailsQuery.isError ? (
        <Alert severity="error" action={<Button color="inherit" onClick={() => detailsQuery.refetch()}>Retry</Button>}>
          {getErrorMessage(detailsQuery.error)}
        </Alert>
      ) : !details ? (
        <Alert severity="info">No job-opening details were found.</Alert>
      ) : (
        <Stack spacing={2.5}>
          <Paper variant="outlined" sx={{ p: { xs: 2, sm: 2.5 }, borderRadius: 3, bgcolor: 'grey.50' }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={2}>
              <Box>
                <Typography variant="h5" fontWeight={750}>{display(details.job_Title)}</Typography>
                <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mt: 0.75, color: 'text.secondary' }}>
                  <Business fontSize="small" />
                  <Typography>{display(details.clientCompanyName)}</Typography>
                </Stack>
              </Box>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Chip label={display(details.proirity_Text || details.priority)} color={details.priority?.toLowerCase() === 'high' ? 'error' : 'warning'} size="small" />
                <Chip label={display(details.status_Text || details.status)} color="success" size="small" />
                <StatusBadge isActive={details.is_Active} />
              </Stack>
            </Stack>
          </Paper>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 2.5 }}>
            <DetailItem label="Department" value={display(details.department)} icon={<Business fontSize="small" />} />
            <DetailItem label="Vacancies" value={display(details.no_Of_Vacancies)} icon={<WorkOutline fontSize="small" />} />
            <DetailItem label="Location" value={display(details.job_Location)} icon={<LocationOn fontSize="small" />} />
            <DetailItem label="Experience" value={range(details.experience_Min, details.experience_Max, ' years')} icon={<WorkOutline fontSize="small" />} />
            <DetailItem label="Salary (LPA)" value={range(details.salary_Min_LPA, details.salary_Max_LPA)} icon={<Payments fontSize="small" />} />
            <DetailItem label="Qualification" value={display(details.qualification)} icon={<School fontSize="small" />} />
            <DetailItem label="Opening Date" value={formatDate(details.opening_Date)} icon={<CalendarMonth fontSize="small" />} />
            <DetailItem label="Closing Date" value={formatDate(details.closing_Date)} icon={<CalendarMonth fontSize="small" />} />
            <DetailItem label="Work Mode" value={<Chip label={display(details.work_Mode_Text || details.work_Mode)} size="small" variant="outlined" />} />
            <DetailItem label="Employment Type" value={<Chip label={display(details.employee_Type_Text || details.employment_Type)} size="small" variant="outlined" />} />
          </Box>

          {(details.keySkill_Name || details.subKeySkill_Name) && <>
            <Divider />
            <Box>
              <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1.25 }}>Skills</Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {skillValues(details.keySkill_Name).map((skill) => <Chip key={`key-${skill}`} label={skill} color="primary" />)}
                {skillValues(details.subKeySkill_Name).map((skill) => <Chip key={`sub-${skill}`} label={skill} variant="outlined" />)}
              </Stack>
            </Box>
          </>}

          {(details.job_Description || details.remarks) && <>
            <Divider />
            {details.job_Description && <DetailItem label="Job Description" value={<Typography sx={{ whiteSpace: 'pre-wrap' }}>{details.job_Description}</Typography>} icon={<Description fontSize="small" />} />}
            {details.remarks && <DetailItem label="Remarks" value={<Typography sx={{ whiteSpace: 'pre-wrap' }}>{details.remarks}</Typography>} />}
          </>}

          {hasAttachment && <>
            <Divider />
            <Box>
              <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1.25 }}>Attachments</Typography>
              <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" spacing={1.5}>
                  <Stack direction="row" spacing={1.25} alignItems="center" minWidth={0}>
                    <Description color="primary" />
                    <Box minWidth={0}>
                      <Typography fontWeight={600} noWrap>{attachmentFileName || 'Job description document'}</Typography>
                      <Typography variant="caption" color="text.secondary">{display(attachmentContentType || 'Document')}</Typography>
                    </Box>
                  </Stack>
                  <Button variant="outlined" startIcon={isDownloading ? <CircularProgress size={16} /> : <Download />} disabled={isDownloading} onClick={handleDownload}>
                    {isDownloading ? 'Downloading…' : 'Download'}
                  </Button>
                </Stack>
              </Paper>
            </Box>
          </>}
        </Stack>
      )}
    </ReusableModal>
  );
}
