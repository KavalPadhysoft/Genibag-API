import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, Avatar, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, MenuItem, Paper, Skeleton, Stack, Tab, Tabs, TextField, Tooltip, Typography } from '@mui/material';
import { Add, CheckCircle, Close, CloudUpload, DeleteOutline, Download, EditOutlined, Event, InsertDriveFile, PersonAddAlt, PhoneCallback } from '@mui/icons-material';
import { DataGrid, type GridColDef, type GridPaginationModel } from '@mui/x-data-grid';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import toast from 'react-hot-toast';
import { recruitmentApi } from '@/api/recruitmentApi';
import { dropdownApi } from '@/api/masterApi';
import type { Candidate, CandidateAssignment, Interview, FollowUp, DropdownOption } from '@/types/recruitment';
import { FormModal, SelectDropdown, TextInput } from '@/components/forms';
import { FormField } from '@/components/forms/FormField';
import { SearchableSelect, type SelectOption } from '@/components/common/SearchableSelect';

type Module = 'candidates' | 'candidate-assignments' | 'interviews' | 'follow-ups';
const modules: { key: Module; label: string; path: string; icon: JSX.Element }[] = [
  { key: 'candidates', label: 'Candidates', path: '/candidates', icon: <PersonAddAlt /> },
  { key: 'candidate-assignments', label: 'Assignments', path: '/candidates?tab=candidate-assignments', icon: <PersonAddAlt /> },
  { key: 'interviews', label: 'Interviews', path: '/candidates?tab=interviews', icon: <Event /> },
  { key: 'follow-ups', label: 'Follow-ups', path: '/candidates?tab=follow-ups', icon: <PhoneCallback /> },
];

const schemas: Record<Module, yup.ObjectSchema<any>> = {
  candidates: yup.object({ candidateName: yup.string().trim().required('Candidate name is required'), email: yup.string().email().required('Email is required'), mobileNo: yup.string().trim().required('Mobile number is required').matches(/^\d{10}$/, 'Mobile number must be exactly 10 digits'), candidateStatus: yup.string().required('Status is required'), keySkillId: yup.number().transform((value, originalValue) => originalValue === '' || originalValue === null || Number.isNaN(value) ? null : value).nullable().required('Key skill is required').moreThan(0, 'Key skill is required'), subSkillIds: yup.array().min(1, 'Select at least one sub skill').required(), totalExperience: yup.number().min(0).nullable().transform((v, o) => o === '' ? null : v), expectedSalary: yup.number().min(0).nullable().transform((v, o) => o === '' ? null : v) }),
  'candidate-assignments': yup.object({ candidateId: yup.number().positive().required(), jobOpeningId: yup.number().positive().required(), applicationStatus: yup.string().required(), appliedDate: yup.string().required() }),
  interviews: yup.object({ candidateAssignmentId: yup.number().positive().required(), interviewRound: yup.string().required(), interviewMode: yup.string().required(), interviewStatus: yup.string().required(), interviewerId: yup.number().positive().required(), scheduledStart: yup.string().required(), scheduledEnd: yup.string().required().test('after', 'End must be later than start', function(v) { return !v || !this.parent.scheduledStart || new Date(v) > new Date(this.parent.scheduledStart); }) }),
  'follow-ups': yup.object({ candidateAssignmentId: yup.number().positive().required(), followUpDate: yup.string().required(), followUpType: yup.string().required(), followUpStatus: yup.string().required() }),
};

const defaults: Record<Module, any> = {
  candidates: { candidateName: '', email: '', mobileNo: '', candidateStatus: '', source: '', gender: '', countryId: null, stateId: null, cityId: null, state: '', city: '', totalExperience: '', expectedSalary: '', keySkillId: '', subSkillIds: [] },
  'candidate-assignments': { candidateId: '', jobOpeningId: '', applicationStatus: '', source: '', appliedDate: new Date().toISOString().slice(0, 10) },
  interviews: { candidateAssignmentId: '', interviewRound: '', interviewMode: '', interviewStatus: '', interviewerId: '', scheduledStart: '', scheduledEnd: '', timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone },
  'follow-ups': { candidateAssignmentId: '', followUpDate: '', followUpType: '', followUpStatus: '', assignedUserId: '' },
};

function label(module: Module) { return modules.find(x => x.key === module)!.label; }
function localDate(value?: string) { return value ? new Date(value).toLocaleString() : '—'; }
async function downloadCv(candidate: Candidate) { const response = await recruitmentApi.candidateFile(candidate.candidateId, 'cv'); const url = URL.createObjectURL(response.data); const link = document.createElement('a'); link.href = url; link.download = candidate.cvFileName || 'candidate-cv'; link.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000); }

function CandidateFileUpload({ kind, file, existingName, existingPreview, required = false, externalError, onChange, onDownload }: { kind: 'cv' | 'photo'; file: File | null; existingName?: string; existingPreview?: string; required?: boolean; externalError?: string; onChange: (file: File | null) => void; onDownload?: () => void }) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState('');
  const isPhoto = kind === 'photo';
  const preview = useMemo(() => file && isPhoto ? URL.createObjectURL(file) : existingPreview, [file, existingPreview, isPhoto]);
  useEffect(() => () => { if (file && preview) URL.revokeObjectURL(preview); }, [file, preview]);

  const selectFile = (next: File | null) => {
    setError('');
    if (!next) { onChange(null); if (inputRef.current) inputRef.current.value = ''; return; }
    const extension = next.name.split('.').pop()?.toLowerCase() || '';
    const allowed = isPhoto ? ['jpg', 'jpeg', 'png', 'webp'] : ['pdf', 'doc', 'docx'];
    const maxBytes = isPhoto ? 5 * 1024 * 1024 : 10 * 1024 * 1024;
    if (!allowed.includes(extension) || (isPhoto && !next.type.startsWith('image/'))) {
      setError(isPhoto ? 'Only JPG, JPEG, PNG, and WEBP image files are allowed.' : 'Only PDF, DOC, and DOCX files are allowed.');
      if (inputRef.current) inputRef.current.value = '';
      return;
    }
    if (next.size > maxBytes) {
      setError(`File size cannot exceed ${isPhoto ? '5' : '10'} MB.`);
      if (inputRef.current) inputRef.current.value = '';
      return;
    }
    onChange(next);
  };

  const name = file?.name || existingName || '';
  return <Box sx={{ gridColumn: isPhoto ? undefined : undefined }}>
    <Typography sx={{ display: 'block', pt: '10px', mb: 0.75, color: externalError ? 'error.main' : '#98a2b3', fontSize: '0.76rem', fontWeight: 700, lineHeight: 1.2, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{isPhoto ? 'Candidate Photo' : 'CV'}{required && <Box component="span" color="error.main"> *</Box>}</Typography>
    <Box role="button" tabIndex={0} onClick={() => inputRef.current?.click()} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); inputRef.current?.click(); } }} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); selectFile(event.dataTransfer.files?.[0] || null); }} sx={{ minHeight: 180, p: 2, border: '1px dashed', borderColor: error || externalError ? 'error.main' : '#D1D5DB', borderRadius: '12px', bgcolor: '#FAFAFA', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', '&:hover': { bgcolor: '#f5f5f5', borderColor: '#F97316' } }}>
      <input ref={inputRef} hidden type="file" accept={isPhoto ? 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp' : '.pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document'} onChange={event => selectFile(event.target.files?.[0] || null)} />
      {name || preview ? <Stack spacing={1.25} alignItems="center" sx={{ width: '100%', minWidth: 0 }}>
        {isPhoto && preview ? <Avatar src={preview} variant="rounded" sx={{ width: 96, height: 96 }} /> : <InsertDriveFile sx={{ fontSize: 42, color: '#F97316' }} />}
        <Typography fontWeight={700} noWrap sx={{ maxWidth: '100%' }}>{name || 'Current candidate photo'}</Typography>
        <Stack direction="row" spacing={0.5} alignItems="center" color="success.dark"><CheckCircle fontSize="small" /><Typography variant="caption" fontWeight={700}>Ready</Typography></Stack>
        <Stack direction="row" spacing={1} flexWrap="wrap" justifyContent="center">
          {onDownload && !file && <Button size="small" onClick={event => { event.stopPropagation(); onDownload(); }}>Download</Button>}
          <Button size="small" variant="outlined" onClick={event => { event.stopPropagation(); inputRef.current?.click(); }}>Replace</Button>
          {file && <Button size="small" color="error" startIcon={<Close />} onClick={event => { event.stopPropagation(); selectFile(null); }}>Remove</Button>}
        </Stack>
      </Stack> : <Stack spacing={1} alignItems="center" textAlign="center"><Box sx={{ width: 54, height: 54, borderRadius: '50%', bgcolor: '#fff7ed', color: '#F97316', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><CloudUpload /></Box><Typography fontWeight={800}>{isPhoto ? 'Upload Candidate Photo' : 'Upload CV'}{required && <Box component="span" color="error.main"> *</Box>}</Typography><Typography variant="body2" color="text.secondary">Drag & drop your file here or click to browse</Typography><Typography variant="caption" color="text.secondary">{isPhoto ? 'JPG, JPEG, PNG, WEBP only. Maximum: 5 MB' : 'PDF, DOC, DOCX only. Maximum: 10 MB'}</Typography></Stack>}
    </Box>
    {(error || externalError) && <Typography variant="caption" color="error" sx={{ display: 'block', mt: 0.75 }}>{error || externalError}</Typography>}
  </Box>;
}

function CandidateAvatar({ candidate, size = 38 }: { candidate: Candidate; size?: number }) {
  const photo = useQuery({ queryKey: ['candidate-photo', candidate.candidateId], queryFn: async () => URL.createObjectURL((await recruitmentApi.candidateFile(candidate.candidateId, 'photo')).data), enabled: !!candidate.hasPhoto, staleTime: Infinity });
  useEffect(() => () => { if (photo.data) URL.revokeObjectURL(photo.data); }, [photo.data]);
  return <Avatar src={photo.data} sx={{ width: size, height: size }}>{candidate.candidateName?.charAt(0)}</Avatar>;
}

export default function RecruitmentPage() {
  const location = useLocation(); const navigate = useNavigate(); const client = useQueryClient();
  const requestedTab = new URLSearchParams(location.search).get('tab') as Module | null;
  const module = (modules.some(item => item.key === requestedTab) ? requestedTab : 'candidates') as Module;
  const [pagination, setPagination] = useState<GridPaginationModel>({ page: 0, pageSize: 10 });
  const [search, setSearch] = useState(''); const [dialog, setDialog] = useState(false); const [editing, setEditing] = useState<any>(null); const [followTab, setFollowTab] = useState('ALL');
  const params = { search: search || undefined, tab: module === 'follow-ups' ? followTab : undefined, pageNumber: pagination.page + 1, pageSize: pagination.pageSize };
  const list = useQuery({ queryKey: ['recruitment', module, params], queryFn: ({ signal }) => recruitmentApi.list<any>(module, params, signal) });
  const summary = useQuery({ queryKey: ['follow-up-summary'], queryFn: recruitmentApi.summary, enabled: module === 'follow-ups' });
  const remove = useMutation({ mutationFn: (id: number) => recruitmentApi.remove(module, id), onSuccess: () => { toast.success('Record deactivated'); client.invalidateQueries({ queryKey: ['recruitment', module] }); } });
  const idField = module === 'candidates' ? 'candidateId' : module === 'candidate-assignments' ? 'candidateAssignmentId' : module === 'interviews' ? 'interviewId' : 'followUpId';
  const columns = useMemo<GridColDef[]>(() => {
    const serial: GridColDef = { field: '_srNo', headerName: 'Sr.No', width: 78, sortable: false, align: 'center', headerAlign: 'center' };
    const action: GridColDef = { field: '_actions', headerName: 'Actions', sortable: false, width: 120, renderCell: p => <Stack direction="row"><Button size="small" onClick={() => { setEditing(p.row); setDialog(true); }}><EditOutlined fontSize="small" /></Button><Button size="small" color="error" onClick={() => { if (window.confirm('Deactivate this record?')) remove.mutate(p.row[idField]); }}><DeleteOutline fontSize="small" /></Button></Stack> };
    if (module === 'candidates') return [serial, { field: 'photo', headerName: 'Photo', width: 72, sortable: false, renderCell: p => <CandidateAvatar candidate={p.row} /> }, { field: 'candidateCode', headerName: 'Code', width: 120 }, { field: 'candidateName', headerName: 'Candidate', flex: 1, minWidth: 180 }, { field: 'mobileNo', headerName: 'Mobile', width: 145 }, { field: 'email', headerName: 'Email', flex: 1, minWidth: 200 }, { field: 'currentCompany', headerName: 'Company', width: 170 }, { field: 'keySkillName', headerName: 'Key skill', width: 150 }, { field: 'subSkillNames', headerName: 'Sub skills', width: 210 }, { field: 'cv', headerName: 'CV', width: 100, sortable: false, renderCell: p => p.row.hasCv ? <Button size="small" startIcon={<Download />} onClick={() => downloadCv(p.row)}>CV</Button> : '—' }, { field: 'candidateStatusName', headerName: 'Status', width: 130, renderCell: p => <Chip size="small" color="primary" variant="outlined" label={p.value || p.row.candidateStatus} /> }, action];
    if (module === 'candidate-assignments') return [serial, { field: 'candidateName', headerName: 'Candidate', flex: 1, minWidth: 170 }, { field: 'mobileNo', headerName: 'Mobile', width: 140 }, { field: 'jobTitle', headerName: 'Job opening', flex: 1, minWidth: 190 }, { field: 'clientCompanyName', headerName: 'Client', width: 180 }, { field: 'applicationStatusName', headerName: 'Status', width: 150 }, { field: 'appliedDate', headerName: 'Applied', width: 120 }, { field: 'nextFollowUp', headerName: 'Next follow-up', width: 170, valueFormatter: v => localDate(v) }, action];
    if (module === 'interviews') return [serial, { field: 'candidateName', headerName: 'Candidate', flex: 1, minWidth: 170 }, { field: 'jobTitle', headerName: 'Job opening', flex: 1, minWidth: 180 }, { field: 'clientCompanyName', headerName: 'Client', width: 170 }, { field: 'interviewRoundName', headerName: 'Round', width: 150 }, { field: 'interviewModeName', headerName: 'Mode', width: 110 }, { field: 'scheduledStart', headerName: 'Scheduled', width: 180, valueFormatter: v => localDate(v) }, { field: 'interviewStatusName', headerName: 'Status', width: 130 }, action];
    return [serial, { field: 'candidateName', headerName: 'Candidate', flex: 1, minWidth: 170 }, { field: 'jobTitle', headerName: 'Job opening', flex: 1, minWidth: 180 }, { field: 'clientCompanyName', headerName: 'Client', width: 170 }, { field: 'followUpDate', headerName: 'Follow-up', width: 180, valueFormatter: v => localDate(v) }, { field: 'followUpTypeName', headerName: 'Type', width: 130 }, { field: 'followUpStatusName', headerName: 'Status', width: 150 }, { field: 'isOverdue', headerName: 'Due', width: 100, renderCell: p => p.value ? <Chip size="small" color="error" label="Overdue" /> : <Chip size="small" color="success" label="On track" /> }, action];
  }, [module, idField]);

  return <Stack spacing={2.5}>
    <Box><Typography variant="h4" fontWeight={800}>Candidate Recruitment</Typography></Box>
    <Paper variant="outlined" sx={{ borderRadius: 3 }}><Tabs value={module} onChange={(_, v) => { setPagination({ page: 0, pageSize: 10 }); navigate(modules.find(x => x.key === v)!.path); }} variant="scrollable">{modules.map(x => <Tab key={x.key} value={x.key} icon={x.icon} iconPosition="start" label={x.label} />)}</Tabs></Paper>
    {module === 'follow-ups' && <Stack direction="row" spacing={1}>{['ALL','TODAY','UPCOMING','OVERDUE'].map(t => <Chip key={t} clickable color={followTab === t ? 'primary' : 'default'} onClick={() => setFollowTab(t)} label={`${t[0] + t.slice(1).toLowerCase()}${t === 'ALL' ? '' : ` (${summary.data?.[t.toLowerCase() as 'today'] ?? 0})`}`} />)}</Stack>}
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 3 }}><Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="space-between"><TextField size="small" placeholder={`Search ${label(module).toLowerCase()}…`} value={search} onChange={e => { setSearch(e.target.value); setPagination(p => ({ ...p, page: 0 })); }} sx={{ minWidth: { sm: 320 } }} /><Button variant="contained" startIcon={<Add />} onClick={() => { setEditing(null); setDialog(true); }}>Add {label(module).replace(/s$/, '')}</Button></Stack></Paper>
    {list.isError ? <Alert severity="error" action={<Button onClick={() => list.refetch()}>Retry</Button>}>{(list.error as Error).message}</Alert> : <Paper variant="outlined" sx={{ height: 560, borderRadius: 3, width: '100%', maxWidth: '100%', minWidth: 0, overflow: 'hidden' }}>{list.isLoading ? <Stack p={3} spacing={2}>{Array.from({ length: 7 }).map((_, i) => <Skeleton key={i} height={42} />)}</Stack> : <Box className="table-scroll-region" sx={{ height: '100%' }}><Box sx={{ minWidth: { xs: 1050, lg: '100%' }, height: '100%' }}><DataGrid rows={(list.data?.items || []).map((row: any, index: number) => ({ ...row, _srNo: pagination.page * pagination.pageSize + index + 1 }))} columns={columns} getRowId={row => row[idField]} rowCount={list.data?.totalRecords || 0} paginationMode="server" paginationModel={pagination} onPaginationModelChange={setPagination} pageSizeOptions={[10, 25, 50]} disableRowSelectionOnClick sx={{ border: 0, '& .MuiDataGrid-columnHeaders': { bgcolor: 'grey.50' }, '& .MuiDataGrid-cell': { py: 1 } }} /></Box></Box>}</Paper>}
    <RecruitmentForm open={dialog} module={module} record={editing} onClose={() => setDialog(false)} onSaved={() => { setDialog(false); client.invalidateQueries({ queryKey: ['recruitment', module] }); client.invalidateQueries({ queryKey: ['follow-up-summary'] }); }} />
  </Stack>;
}

function RecruitmentForm({ open, module, record, onClose, onSaved }: { open: boolean; module: Module; record: any; onClose: () => void; onSaved: () => void }) {
  const { register, control, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<any>({ resolver: yupResolver(schemas[module]), defaultValues: defaults[module] });
  const [cvFile, setCvFile] = useState<File | null>(null); const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [cvError, setCvError] = useState('');
  const existingPhoto = useQuery({ queryKey: ['candidate-form-photo', record?.candidateId], queryFn: async () => URL.createObjectURL((await recruitmentApi.candidateFile(record.candidateId, 'photo')).data), enabled: open && module === 'candidates' && !!record?.candidateId && !!record?.hasPhoto, staleTime: Infinity });
  useEffect(() => () => { if (existingPhoto.data) URL.revokeObjectURL(existingPhoto.data); }, [existingPhoto.data]);
  const idField = module === 'candidates' ? 'candidateId' : module === 'candidate-assignments' ? 'candidateAssignmentId' : module === 'interviews' ? 'interviewId' : 'followUpId';
  const lovTypes = module === 'candidates' ? ['candidate-statuses','candidate-sources','genders','notice-periods'] : module === 'candidate-assignments' ? ['application-statuses','candidate-sources','candidates','job-openings-with-clients','users'] : module === 'interviews' ? ['candidate-assignments','interview-rounds','interview-modes','interview-statuses','interview-results','interviewers'] : ['candidate-assignments','follow-up-types','follow-up-statuses','users'];
  const dropdowns = useQuery({ queryKey: ['recruitment-form-options', module], queryFn: async ({ signal }) => Object.fromEntries(await Promise.all(lovTypes.map(async type => [type, await recruitmentApi.dropdown(type, '', signal)]))), enabled: open, staleTime: 10 * 60_000 });
  const selectedCountryId = Number(watch('countryId') || 0);
  const selectedStateId = Number(watch('stateId') || 0);
  const countries = useQuery({ queryKey: ['candidate-countries'], queryFn: async () => (await dropdownApi.getCountryDropdown()).data || [], enabled: open && module === 'candidates', staleTime: 10 * 60_000 });
  const states = useQuery({ queryKey: ['candidate-states', selectedCountryId], queryFn: async () => (await dropdownApi.getStateDropdown(selectedCountryId)).data || [], enabled: open && module === 'candidates' && selectedCountryId > 0, staleTime: 10 * 60_000 });
  const cities = useQuery({ queryKey: ['candidate-cities', selectedCountryId, selectedStateId], queryFn: async () => (await dropdownApi.getCityDropdown(selectedCountryId, selectedStateId)).data || [], enabled: open && module === 'candidates' && selectedCountryId > 0 && selectedStateId > 0, staleTime: 10 * 60_000 });
  useEffect(() => { if (open) { reset(record ? { ...record, scheduledStart: record.scheduledStart?.slice(0,16), scheduledEnd: record.scheduledEnd?.slice(0,16), followUpDate: record.followUpDate?.slice(0,16), nextFollowUpDate: record.nextFollowUpDate?.slice(0,16), subSkillIds: record.subSkillIds ? String(record.subSkillIds).split(',').filter(Boolean) : [] } : defaults[module]); setCvFile(null); setPhotoFile(null); setCvError(''); } }, [open, record, module, reset]);
  const save = useMutation({ mutationFn: async (data: any) => { const { countryId: _countryId, stateId: _stateId, cityId: _cityId, ...saveData } = data; const payload = { ...saveData, subSkillIds: Array.isArray(data.subSkillIds) ? data.subSkillIds.join(',') : data.subSkillIds }; const result: any = await recruitmentApi.save(module, record?.[idField], payload); const candidateId = record?.candidateId || result?.candidateId; if (module === 'candidates' && candidateId) { if (cvFile) await recruitmentApi.uploadCandidateFile(candidateId, 'cv', cvFile); if (photoFile) await recruitmentApi.uploadCandidateFile(candidateId, 'photo', photoFile); } return result; }, onSuccess: () => { toast.success(`${label(module).replace(/s$/, '')} saved successfully`); onSaved(); }, onError: e => toast.error((e as Error).message) });
  const options = (type: string) => (dropdowns.data?.[type] || []) as DropdownOption[];
  const Select = ({ name, title, type, required = false, disabled = false }: { name: string; title: string; type: string; required?: boolean; disabled?: boolean }) => <Controller name={name} control={control} render={({ field }) => {
    const selectOptions: SelectOption[] = options(type).map(option => ({ value: option.value, label: option.label }));
    const selected = selectOptions.find(option => String(option.value) === String(field.value)) || null;
    return <SelectDropdown id={`recruitment-${name}`} label={title} required={required} options={selectOptions} value={selected} onChange={option => field.onChange(option ? (['candidateId','jobOpeningId','candidateAssignmentId','interviewerId','assignedUserId','contactedById'].includes(name) ? Number(option.value) : String(option.value)) : null)} error={errors[name]?.message as string} isLoading={dropdowns.isLoading} disabled={disabled} placeholder={`Select ${title.toLowerCase()}`} />;
  }} />;
  const Field = ({ name, title, type = 'text', multiline = false, required = false }: { name: string; title: string; type?: string; multiline?: boolean; required?: boolean }) => <TextInput id={`recruitment-${name}`} label={title} required={required} fullWidth={multiline} type={type} multiline={multiline} rows={multiline ? 3 : undefined} placeholder={type.includes('date') ? undefined : `Enter ${title.toLowerCase()}`} error={errors[name]?.message as string} fieldProps={register(name)} />;
  const mobileField = register('mobileNo');
  const mode = watch('interviewMode');
  const selectedKeySkill = Number(watch('keySkillId') || 0);
  const [quickAdd, setQuickAdd] = useState<'key' | 'sub' | null>(null);
  const [newSkillName, setNewSkillName] = useState('');
  const keySkills = useQuery({ queryKey: ['candidate-key-skills'], queryFn: recruitmentApi.keySkills, enabled: open && module === 'candidates' });
  const subSkills = useQuery({ queryKey: ['candidate-sub-skills', selectedKeySkill], queryFn: () => recruitmentApi.subSkills(selectedKeySkill), enabled: open && module === 'candidates' && selectedKeySkill > 0 });
  const addSkill = useMutation({ mutationFn: ({ skill, parentId }: { skill: string; parentId: number }) => recruitmentApi.addSkill(skill, parentId), onSuccess: async (id, variables) => { if (variables.parentId === 0) { await keySkills.refetch(); setValue('keySkillId', id, { shouldValidate: true }); setValue('subSkillIds', []); } else { await subSkills.refetch(); const current = watch('subSkillIds') || []; setValue('subSkillIds', [...current.map(String), String(id)], { shouldValidate: true }); } setQuickAdd(null); setNewSkillName(''); toast.success('Skill added'); }, onError: e => toast.error((e as Error).message) });
  const submitQuickSkill = () => { const value = newSkillName.trim(); if (!value) return; addSkill.mutate({ skill: value, parentId: quickAdd === 'sub' ? selectedKeySkill : 0 }); };
  useEffect(() => {
    if (!open || module !== 'candidates' || record || !dropdowns.data) return;
    const newStatus = options('candidate-statuses').find(option => option.label.trim().toLowerCase() === 'new' || String(option.value).trim().toLowerCase() === 'new');
    if (newStatus) setValue('candidateStatus', String(newStatus.value), { shouldValidate: true });
  }, [open, module, record, dropdowns.data, setValue]);
  const validateCv = () => {
    if (module === 'candidates' && !cvFile && !record?.hasCv) {
      setCvError('CV is required');
      return false;
    }
    setCvError('');
    return true;
  };
  const submitForm = handleSubmit(data => {
    if (!validateCv()) return;
    save.mutate(data);
  }, () => { validateCv(); });
  return <><FormModal open={open} title={`${record ? 'Edit' : 'Add'} ${label(module).replace(/s$/, '')}`} onClose={onClose} maxWidth="md" onSubmit={submitForm} isSubmitting={save.isPending || dropdowns.isLoading}>
    {module === 'candidates' && <><Box sx={{ gridColumn: '1/-1', display: 'flex', alignItems: 'center', gap: 2 }}>{record && <CandidateAvatar candidate={record} size={72} />}<Typography color="text.secondary">Candidate profile and professional details</Typography></Box><Field name="candidateName" title="Candidate name" required /><Field name="email" title="Email" required /><TextInput id="candidate-mobile-number" label="Mobile number" required placeholder="Enter 10-digit mobile number" error={errors.mobileNo?.message as string} inputProps={{ inputMode: 'numeric', pattern: '[0-9]*', maxLength: 10 }} fieldProps={{ ...mobileField, onChange: (event: ChangeEvent<HTMLInputElement>) => { event.target.value = event.target.value.replace(/\D/g, '').slice(0, 10); mobileField.onChange(event); } }} /><Field name="alternateMobileNo" title="Alternate mobile" /><Select name="gender" title="Gender" type="genders" /><Field name="dateOfBirth" title="Date of birth" type="date" />
      <Controller name="countryId" control={control} render={({ field }) => { const countryOptions: SelectOption[] = (countries.data || []).map(item => ({ value: Number(item.id), label: item.name })); return <SelectDropdown id="candidate-country" label="Country" options={countryOptions} value={countryOptions.find(option => Number(option.value) === Number(field.value)) || null} onChange={option => { field.onChange(option ? Number(option.value) : null); setValue('stateId', null); setValue('cityId', null); setValue('state', ''); setValue('city', ''); }} isLoading={countries.isLoading} placeholder="Select Country" />; }} />
      <Controller name="stateId" control={control} render={({ field }) => { const stateOptions: SelectOption[] = (states.data || []).map(item => ({ value: Number(item.id), label: item.name })); return <SelectDropdown id="candidate-state" label="State" options={stateOptions} value={stateOptions.find(option => Number(option.value) === Number(field.value)) || null} onChange={option => { field.onChange(option ? Number(option.value) : null); setValue('state', option?.label || ''); setValue('cityId', null); setValue('city', ''); }} isLoading={states.isLoading} disabled={!selectedCountryId} placeholder={selectedCountryId ? 'Select State' : 'Select country first'} />; }} />
      <Controller name="cityId" control={control} render={({ field }) => { const cityOptions: SelectOption[] = (cities.data || []).map(item => ({ value: Number(item.id), label: item.name })); return <SelectDropdown id="candidate-city" label="City" options={cityOptions} value={cityOptions.find(option => Number(option.value) === Number(field.value)) || null} onChange={option => { field.onChange(option ? Number(option.value) : null); setValue('city', option?.label || ''); }} isLoading={cities.isLoading} disabled={!selectedStateId} placeholder={selectedStateId ? 'Select City' : 'Select state first'} />; }} />
      <Field name="currentCompany" title="Current company" /><Field name="currentDesignation" title="Current designation" /><Field name="totalExperience" title="Total experience" type="number" /><Select name="noticePeriod" title="Notice period" type="notice-periods" /><Field name="currentSalary" title="Current salary" type="number" /><Field name="expectedSalary" title="Expected salary" type="number" /><Field name="qualification" title="Qualification" />
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 44px', gap: 1, alignItems: 'start' }}><Controller name="keySkillId" control={control} render={({ field }) => { const skillOptions: SelectOption[] = (keySkills.data || []).map(s => ({ value: s.id, label: s.skill })); return <SelectDropdown id="candidate-key-skill" label="Key Skill" required options={skillOptions} value={skillOptions.find(o => Number(o.value) === Number(field.value)) || null} onChange={option => { field.onChange(option ? Number(option.value) : null); setValue('subSkillIds', []); }} error={errors.keySkillId?.message as string} isLoading={keySkills.isLoading} placeholder="Select Key Skill" />; }} /><Tooltip title="Add Key Skill"><IconButton color="primary" onClick={() => { setNewSkillName(''); setQuickAdd('key'); }} aria-label="Add key skill" sx={{ mt: '29px', width: 44, height: 44, border: '1px solid #f36b3a', borderRadius: '12px' }}><Add /></IconButton></Tooltip></Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 44px', gap: 1, alignItems: 'start' }}><Controller name="subSkillIds" control={control} render={({ field }) => { const subOptions: SelectOption[] = (subSkills.data || []).map(s => ({ value: String(s.id), label: s.skill })); const selected = subOptions.filter(option => (field.value || []).map(String).includes(String(option.value))); return <FormField id="candidate-sub-skills" label="Sub Skills" required error={errors.subSkillIds?.message as string}><SearchableSelect id="candidate-sub-skills" options={subOptions} value={selected as any} onChange={value => field.onChange(Array.isArray(value) ? value.map(option => String(option.value)) : [])} isMulti isClearable isLoading={subSkills.isLoading} disabled={!selectedKeySkill} hasError={!!errors.subSkillIds} placeholder={selectedKeySkill ? 'Select Sub Skills' : 'Select Key Skill first'} /></FormField>; }} /><Tooltip title={selectedKeySkill ? 'Add Sub Skill' : 'Select Key Skill first'}><span><IconButton color="primary" disabled={!selectedKeySkill} onClick={() => { setNewSkillName(''); setQuickAdd('sub'); }} aria-label="Add sub skill" sx={{ mt: '29px', width: 44, height: 44, border: '1px solid', borderColor: selectedKeySkill ? '#f36b3a' : 'divider', borderRadius: '12px' }}><Add /></IconButton></span></Tooltip></Box>
      <Box sx={{ gridColumn: '1/-1', display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, columnGap: 2, alignItems: 'start' }}>
        <Select name="candidateStatus" title="Candidate status" type="candidate-statuses" required disabled /><Select name="source" title="Source" type="candidate-sources" />
        <CandidateFileUpload kind="cv" file={cvFile} existingName={record?.cvFileName} required externalError={cvError} onChange={file => { setCvFile(file); if (file || record?.hasCv) setCvError(''); }} onDownload={record?.hasCv ? () => downloadCv(record) : undefined} />
        <CandidateFileUpload kind="photo" file={photoFile} existingName={record?.photoFileName} existingPreview={existingPhoto.data} onChange={setPhotoFile} />
      </Box>
      <Box sx={{ gridColumn: '1/-1' }}><Field name="remarks" title="Remarks" multiline /></Box></>}
    {module === 'candidate-assignments' && <><Select name="candidateId" title="Candidate" type="candidates" required /><Select name="jobOpeningId" title="Job opening · Client company" type="job-openings-with-clients" required /><Select name="applicationStatus" title="Application status" type="application-statuses" required /><Select name="source" title="Source" type="candidate-sources" /><Field name="expectedSalary" title="Expected salary" type="number" /><Field name="offeredSalary" title="Offered salary" type="number" /><Field name="appliedDate" title="Applied date" type="date" required /><Select name="assignedRecruiterId" title="Recruiter" type="users" /><Box sx={{ gridColumn: '1/-1' }}><Field name="remarks" title="Remarks" multiline /></Box></>}
    {module === 'interviews' && <><Select name="candidateAssignmentId" title="Candidate · Job · Client" type="candidate-assignments" required /><Select name="interviewRound" title="Interview round" type="interview-rounds" required /><Select name="interviewMode" title="Interview mode" type="interview-modes" required /><Select name="interviewStatus" title="Interview status" type="interview-statuses" required /><Select name="interviewerId" title="Interviewer" type="interviewers" required /><Field name="scheduledStart" title="Start" type="datetime-local" required /><Field name="scheduledEnd" title="End" type="datetime-local" required /><Field name="timeZone" title="Time zone" />{mode === '1' && <Field name="meetingLink" title="Meeting link" required />}{mode === '3' && <Field name="location" title="Location" required />}<Select name="interviewResult" title="Result" type="interview-results" /><Field name="rating" title="Rating (1–5)" type="number" /><Box sx={{ gridColumn: '1/-1' }}><Field name="overallFeedback" title="Overall feedback" multiline /></Box></>}
    {module === 'follow-ups' && <><Select name="candidateAssignmentId" title="Candidate · Job · Client" type="candidate-assignments" required /><Field name="followUpDate" title="Follow-up date and time" type="datetime-local" required /><Select name="followUpType" title="Follow-up type" type="follow-up-types" required /><Select name="followUpStatus" title="Follow-up status" type="follow-up-statuses" required /><Select name="contactedById" title="Contacted by" type="users" /><Select name="assignedUserId" title="Assigned user" type="users" /><Field name="nextFollowUpDate" title="Next follow-up" type="datetime-local" /><Select name="nextFollowUpType" title="Next follow-up type" type="follow-up-types" /><Field name="reminderDate" title="Reminder" type="datetime-local" /><Box sx={{ gridColumn: '1/-1' }}><Field name="remarks" title="Remarks" multiline /></Box></>}
  {dropdowns.isError && <Alert severity="error" sx={{ mt: 2, gridColumn: '1/-1' }}>Dropdown values could not be loaded.</Alert>}
  </FormModal>
    <Dialog open={quickAdd !== null} onClose={() => !addSkill.isPending && setQuickAdd(null)} fullWidth maxWidth="xs">
      <DialogTitle fontWeight={700}>Add {quickAdd === 'sub' ? 'Sub Skill' : 'Key Skill'}</DialogTitle>
      <DialogContent dividers><TextField autoFocus fullWidth required label={quickAdd === 'sub' ? 'Sub Skill' : 'Key Skill'} value={newSkillName} onChange={event => setNewSkillName(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); submitQuickSkill(); } }} /></DialogContent>
      <DialogActions><Button onClick={() => setQuickAdd(null)} disabled={addSkill.isPending}>Cancel</Button><Button variant="contained" onClick={submitQuickSkill} disabled={!newSkillName.trim() || addSkill.isPending}>{addSkill.isPending ? 'Saving…' : 'Save'}</Button></DialogActions>
    </Dialog>
  </>;
}
