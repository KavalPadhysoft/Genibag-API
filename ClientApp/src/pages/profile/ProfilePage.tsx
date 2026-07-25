import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Avatar,
  Stack,
  Grid,
  Divider,
  Skeleton,
} from '@mui/material';
import {
  Person as PersonIcon,
  Save as SaveIcon,
  Edit as EditIcon,
  Cancel as CancelIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  AdminPanelSettings as RoleIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PageHeader } from '@/components/common/PageHeader';
import { useAuthStore } from '@/store';
import { userApi } from '@/api/userApi';
import { getErrorMessage } from '@/api/axiosClient';
import type { User } from '@/types/user';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [editing, setEditing] = React.useState(false);
  const [formData, setFormData] = React.useState({
    email: '',
    mobileNumber: '',
  });

  const userId = user?.userId;

  React.useEffect(() => {
    console.log('[Profile] Auth user:', user ? { userId: user.userId, userName: user.userName } : null);
  }, [user]);

  const { data: userData, isLoading, error } = useQuery({
    queryKey: ['profile', userId],
    queryFn: async () => {
      console.log('[Profile] Fetching profile for userId:', userId);
      if (!userId || userId <= 0) {
        throw new Error('User ID not found. Please log in again.');
      }
      const response = await userApi.getById(userId);
      console.log('[Profile] API response:', response);
      return response.data as unknown as User;
    },
    enabled: !!user,
    retry: 1,
  });

  React.useEffect(() => {
    if (userData) {
      setFormData({
        email: userData.email || '',
        mobileNumber: userData.mobileNumber || '',
      });
    }
  }, [userData]);

  const updateMutation = useMutation({
    mutationFn: async () => {
      if (!userData) return;
      return userApi.add({
        id: userData.id,
        userName: userData.userName,
        email: formData.email,
        mobileNumber: formData.mobileNumber,
        roleId: userData.roleId,
        isActive: userData.isActive,
      });
    },
    onSuccess: () => {
      toast.success('Profile updated successfully');
      setEditing(false);
      queryClient.invalidateQueries({ queryKey: ['profile', userId] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  if (isLoading) {
    return (
      <Box>
        <PageHeader title="Profile" />
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Card sx={{ p: 4 }}>
              <Stack alignItems="center" spacing={2}>
                <Skeleton variant="circular" width={100} height={100} />
                <Skeleton variant="text" width={160} height={28} />
                <Skeleton variant="text" width={100} height={20} />
                <Skeleton variant="rounded" width={80} height={26} />
              </Stack>
            </Card>
          </Grid>
          <Grid item xs={12} md={8}>
            <Card sx={{ p: 4 }}>
              <Skeleton variant="text" width={180} height={30} sx={{ mb: 2 }} />
              <Skeleton variant="rounded" width="100%" height={280} />
            </Card>
          </Grid>
        </Grid>
      </Box>
    );
  }

  if (error || (!isLoading && !userData && user)) {
    return (
      <Box>
        <PageHeader title="Profile" subtitle="View and update your profile information" breadcrumbs={[{ label: 'Profile' }]} />
        <Card sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="error" gutterBottom>
            Unable to load profile
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {error ? getErrorMessage(error) : 'User data not found. Please log in again.'}
          </Typography>
        </Card>
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader
        title="Profile"
        subtitle="View and update your profile information"
        breadcrumbs={[{ label: 'Profile' }]}
      />

      <Grid container spacing={3}>
        {/* Profile Summary Card - 30% */}
        <Grid item xs={12} md={4}>
          <Card
            sx={{
              position: 'relative',
              overflow: 'visible',
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: 100,
                borderRadius: '20px 20px 0 0',
                background: 'linear-gradient(135deg, #F36B3A 0%, #E45826 100%)',
              },
            }}
          >
            <CardContent sx={{ pt: 7, pb: 4, textAlign: 'center' }}>
              <Avatar
                sx={{
                  width: 88,
                  height: 88,
                  mx: 'auto',
                  mb: 2,
                  bgcolor: '#F36B3A',
                  fontSize: '2.25rem',
                  fontWeight: 600,
                  boxShadow: '0 8px 24px rgba(243, 107, 58, 0.35)',
                  border: '4px solid',
                  borderColor: 'background.paper',
                }}
              >
                {userData?.userName?.charAt(0)?.toUpperCase() || 'U'}
              </Avatar>

              <Typography variant="h6" fontWeight={700} sx={{ mb: 0.25 }}>
                {userData?.userName || 'User'}
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mb: 2, fontWeight: 500 }}
              >
                {userData?.rolename || 'No Role'}
              </Typography>

              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.75,
                  px: 2,
                  py: 0.5,
                  borderRadius: 10,
                  bgcolor: userData?.isActive ? 'rgba(76, 175, 80, 0.1)' : 'rgba(244, 67, 54, 0.1)',
                  color: userData?.isActive ? 'success.main' : 'error.main',
                  fontWeight: 600,
                  fontSize: '0.8rem',
                  mb: 3,
                }}
              >
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    bgcolor: userData?.isActive ? 'success.main' : 'error.main',
                  }}
                />
                {userData?.isActive ? 'Active' : 'Inactive'}
              </Box>

              <Divider sx={{ mb: 3 }} />

              <Stack spacing={2} sx={{ textAlign: 'left' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: '10px',
                      bgcolor: 'rgba(243, 107, 58, 0.08)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <EmailIcon sx={{ fontSize: 18, color: 'primary.main' }} />
                  </Box>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.2 }}>
                      Email
                    </Typography>
                    <Typography variant="body2" fontWeight={500} noWrap sx={{ fontSize: '0.85rem' }}>
                      {userData?.email || 'Not provided'}
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: '10px',
                      bgcolor: 'rgba(243, 107, 58, 0.08)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <PhoneIcon sx={{ fontSize: 18, color: 'primary.main' }} />
                  </Box>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.2 }}>
                      Phone
                    </Typography>
                    <Typography variant="body2" fontWeight={500} noWrap sx={{ fontSize: '0.85rem' }}>
                      {userData?.mobileNumber || 'Not provided'}
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: '10px',
                      bgcolor: 'rgba(243, 107, 58, 0.08)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <RoleIcon sx={{ fontSize: 18, color: 'primary.main' }} />
                  </Box>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.2 }}>
                      Role
                    </Typography>
                    <Typography variant="body2" fontWeight={500} noWrap sx={{ fontSize: '0.85rem' }}>
                      {userData?.rolename || 'Not assigned'}
                    </Typography>
                  </Box>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Information Form Card - 70% */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent sx={{ p: { xs: 3, md: 4 } }}>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  mb: 3,
                }}
              >
                <Box>
                  <Typography variant="h6" fontWeight={700} sx={{ mb: 0.25 }}>
                    Personal Information
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {editing ? 'Update your contact details below' : 'Your account details are shown below'}
                  </Typography>
                </Box>
                <Button
                  variant={editing ? 'outlined' : 'contained'}
                  startIcon={editing ? <CancelIcon /> : <EditIcon />}
                  onClick={() => {
                    if (editing) {
                      setFormData({
                        email: userData?.email || '',
                        mobileNumber: userData?.mobileNumber || '',
                      });
                    }
                    setEditing(!editing);
                  }}
                  sx={{ borderRadius: '12px', textTransform: 'none', fontWeight: 600 }}
                >
                  {editing ? 'Cancel' : 'Edit Profile'}
                </Button>
              </Box>

              <Divider sx={{ mb: 3 }} />

              <Grid container spacing={2.5}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Username"
                    value={userData?.userName || ''}
                    disabled
                    size="small"
                    sx={{
                      '& .MuiInputBase-input.Mui-disabled': {
                        WebkitTextFillColor: 'rgba(0,0,0,0.6)',
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Role"
                    value={userData?.rolename || ''}
                    disabled
                    size="small"
                    sx={{
                      '& .MuiInputBase-input.Mui-disabled': {
                        WebkitTextFillColor: 'rgba(0,0,0,0.6)',
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Email Address"
                    value={editing ? formData.email : userData?.email || ''}
                    disabled={!editing}
                    size="small"
                    onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                    sx={
                      editing
                        ? {
                            '& .MuiOutlinedInput-root': {
                              '& fieldset': { borderColor: 'rgba(0,0,0,0.15)' },
                              '&:hover fieldset': { borderColor: 'primary.main' },
                              '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: 2 },
                            },
                          }
                        : {
                            '& .MuiInputBase-input.Mui-disabled': {
                              WebkitTextFillColor: 'rgba(0,0,0,0.6)',
                            },
                          }
                    }
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Mobile Number"
                    value={editing ? formData.mobileNumber : userData?.mobileNumber || ''}
                    disabled={!editing}
                    size="small"
                    onChange={(e) => setFormData((prev) => ({ ...prev, mobileNumber: e.target.value }))}
                    sx={
                      editing
                        ? {
                            '& .MuiOutlinedInput-root': {
                              '& fieldset': { borderColor: 'rgba(0,0,0,0.15)' },
                              '&:hover fieldset': { borderColor: 'primary.main' },
                              '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: 2 },
                            },
                          }
                        : {
                            '& .MuiInputBase-input.Mui-disabled': {
                              WebkitTextFillColor: 'rgba(0,0,0,0.6)',
                            },
                          }
                    }
                  />
                </Grid>
              </Grid>

              {editing && (
                <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end', gap: 1.5 }}>
                  <Button
                    variant="outlined"
                    onClick={() => {
                      setFormData({
                        email: userData?.email || '',
                        mobileNumber: userData?.mobileNumber || '',
                      });
                      setEditing(false);
                    }}
                    sx={{ borderRadius: '12px', textTransform: 'none', fontWeight: 600 }}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<SaveIcon />}
                    onClick={() => updateMutation.mutate()}
                    disabled={updateMutation.isPending}
                    sx={{ borderRadius: '12px', textTransform: 'none', fontWeight: 600, px: 3 }}
                  >
                    {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
                  </Button>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
