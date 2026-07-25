import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Link,
  InputAdornment,
  IconButton,
  CircularProgress,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { Visibility, VisibilityOff, Person as PersonIcon, Lock as LockIcon } from '@mui/icons-material';
import { Link as RouterLink } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useAuth } from '@/contexts/AuthContext';
import { BRAND } from '@/contexts/ThemeContext';

const schema = yup.object({
  userName: yup.string().required('Username is required'),
  password: yup.string().required('Password is required'),
});

type LoginForm = yup.InferType<typeof schema>;

export default function LoginPage() {
  const { login, isLoading } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm<LoginForm>({
    resolver: yupResolver(schema),
  });

  const onSubmit = async (data: LoginForm) => {
    try {
      await login(data);
    } catch (error: any) {
      setError('root', { message: error?.message || 'Login failed' });
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        background: `linear-gradient(135deg, ${BRAND.orange} 0%, ${BRAND.orangeDark} 50%, #d44a1a 100%)`,
        position: 'relative',
        overflowX: 'hidden',
        overflowY: 'auto',
        px: { xs: 1.5, sm: 2.5 },
        py: { xs: 2, sm: 3 },
      }}
    >
      {/* Floating decorative shapes */}
      <Box
        sx={{
          position: 'absolute',
          top: '-10%',
          right: '-5%',
          width: 400,
          height: 400,
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.06)',
          pointerEvents: 'none',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          bottom: '-15%',
          left: '-8%',
          width: 500,
          height: 500,
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.04)',
          pointerEvents: 'none',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          top: '20%',
          left: '10%',
          width: 150,
          height: 150,
          borderRadius: '30%',
          background: 'rgba(255,255,255,0.05)',
          transform: 'rotate(45deg)',
          pointerEvents: 'none',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          bottom: '20%',
          right: '15%',
          width: 100,
          height: 100,
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.04)',
          pointerEvents: 'none',
        }}
      />

      {/* Auth Card */}
      <Card
        sx={{
          width: '100%',
          maxWidth: 460,
          flexShrink: 0,
          my: 'auto',
          position: 'relative',
          zIndex: 1,
          borderRadius: { xs: '16px', sm: '20px' },
          boxShadow: '0 25px 80px rgba(0,0,0,0.2)',
          animation: 'fadeIn 0.5s ease-out',
          '@keyframes fadeIn': {
            '0%': { opacity: 0, transform: 'translateY(20px)' },
            '100%': { opacity: 1, transform: 'translateY(0)' },
          },
        }}
      >
        <CardContent sx={{ p: { xs: 2.25, sm: 4 } }}>
          {/* Brand */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: { xs: 1, sm: 1.75 },
              mb: { xs: 2.5, sm: 3.5 },
            }}
          >
            <Box
              component="img"
              src="/favicon.svg"
              alt="GenieBag Solutions"
              sx={{
                height: { xs: 44, sm: 60 },
                width: 'auto',
                flexShrink: 0,
                '&:not([src])': { display: 'none' },
              }}
              onError={(e: any) => { e.target.style.display = 'none'; }}
            />
            <Typography
              variant="h4"
              sx={{
                fontFamily: '"Poppins", sans-serif',
                fontWeight: 600,
                fontSize: { xs: '1.25rem', sm: '1.9rem' },
                lineHeight: 1.15,
                color: BRAND.orange,
                whiteSpace: 'nowrap',
              }}
            >
              GenieBag Solution
            </Typography>
          </Box>

          {/* Error */}
          {errors.root && (
            <Box
              sx={{
                mb: { xs: 2, sm: 3 },
                p: 1.5,
                borderRadius: '12px',
                bgcolor: '#FFF5F5',
                border: '1px solid #FECACA',
                animation: 'shake 0.3s ease',
                '@keyframes shake': {
                  '0%, 100%': { transform: 'translateX(0)' },
                  '25%': { transform: 'translateX(-5px)' },
                  '75%': { transform: 'translateX(5px)' },
                },
              }}
            >
              <Typography variant="body2" color="error" textAlign="center" fontWeight={500}>
                {errors.root.message}
              </Typography>
            </Box>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Username */}
            <TextField
              fullWidth
              label="Username"
              {...register('userName')}
              error={!!errors.userName}
              helperText={errors.userName?.message}
              sx={{ mb: { xs: 2, sm: 2.5 } }}
              autoComplete="username"
              autoFocus
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonIcon sx={{ color: '#bbb' }} />
                  </InputAdornment>
                ),
              }}
            />

            {/* Password */}
            <TextField
              fullWidth
              label="Password"
              type={showPassword ? 'text' : 'password'}
              {...register('password')}
              error={!!errors.password}
              helperText={errors.password?.message}
              sx={{ mb: 1 }}
              autoComplete="current-password"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockIcon sx={{ color: '#bbb' }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                      size="small"
                      sx={{ color: '#999' }}
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            {/* Forgot Password */}
            <Box sx={{ textAlign: 'right', mb: { xs: 2.5, sm: 3 }, mt: 0.5 }}>
              <Link
                component={RouterLink}
                to="/forgot-password"
                variant="body2"
                sx={{
                  color: BRAND.orange,
                  fontWeight: 500,
                  textDecoration: 'none',
                  fontSize: '0.875rem',
                  '&:hover': { textDecoration: 'underline' },
                }}
              >
                Forgot Password?
              </Link>
            </Box>

            {/* Sign In Button */}
            <Button
              fullWidth
              type="submit"
              variant="contained"
              size="large"
              disabled={isLoading}
              sx={{
                py: 1.75,
                fontSize: '1rem',
                fontWeight: 600,
                borderRadius: '14px',
                background: `linear-gradient(135deg, ${BRAND.orange} 0%, ${BRAND.orangeDark} 100%)`,
                boxShadow: '0 8px 24px rgba(243,107,58,0.35)',
                textTransform: 'none',
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: `linear-gradient(135deg, ${BRAND.orangeDark} 0%, #c94420 100%)`,
                  boxShadow: '0 12px 32px rgba(243,107,58,0.45)',
                  transform: 'translateY(-1px)',
                },
                '&:active': {
                  transform: 'translateY(0)',
                },
                '&.Mui-disabled': {
                  background: `linear-gradient(135deg, ${BRAND.orange} 0%, ${BRAND.orangeDark} 100%)`,
                  opacity: 0.7,
                },
              }}
            >
              {isLoading ? (
                <CircularProgress size={22} color="inherit" />
              ) : (
                'Sign In'
              )}
            </Button>
          </form>

          {/* OR Divider */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              my: { xs: 2.5, sm: 3 },
              gap: 2,
            }}
          >
            <Box sx={{ flex: 1, height: '1px', bgcolor: '#E6E6E6' }} />
            <Typography variant="body2" sx={{ color: '#bbb', fontWeight: 500, fontSize: '0.8rem' }}>
              OR
            </Typography>
            <Box sx={{ flex: 1, height: '1px', bgcolor: '#E6E6E6' }} />
          </Box>

          {/* Contact Admin */}
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="body2" sx={{ color: '#888', fontSize: '0.875rem' }}>
              Don't have an account?{' '}
              <Typography
                component="span"
                variant="body2"
                sx={{
                  color: BRAND.orange,
                  fontWeight: 600,
                  cursor: 'default',
                }}
              >
                Contact Administrator
              </Typography>
            </Typography>
          </Box>
        </CardContent>
      </Card>

      {/* Footer */}
      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          mt: 1.5,
          flexShrink: 0,
          textAlign: 'center',
          pointerEvents: 'none',
        }}
      >
        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)', display: 'block' }}>
          &copy; {new Date().getFullYear()} GenieBag Solutions
        </Typography>
        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.7rem' }}>
          The Management Basket
        </Typography>
      </Box>
    </Box>
  );
}
