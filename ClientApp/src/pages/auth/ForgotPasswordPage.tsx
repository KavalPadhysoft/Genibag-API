import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Link,
  CircularProgress,
  InputAdornment,
  IconButton,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  ArrowBack as BackIcon,
  Email as EmailIcon,
  LockReset as ResetIcon,
  CheckCircle as CheckIcon,
  Verified as VerifiedIcon,
} from '@mui/icons-material';
import { Link as RouterLink } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useAuth } from '@/contexts/AuthContext';
import toast from 'react-hot-toast';
import { BRAND } from '@/contexts/ThemeContext';

const emailSchema = yup.object({
  email: yup.string().email('Invalid email').required('Email is required'),
});

const resetSchema = yup.object({
  newPassword: yup
    .string()
    .required('New password is required'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('newPassword')], 'Passwords must match')
    .required('Please confirm your password'),
});

type EmailForm = yup.InferType<typeof emailSchema>;
type ResetForm = yup.InferType<typeof resetSchema>;

function OtpInput({ value, onChange, length = 6 }: { value: string; onChange: (v: string) => void; length?: number }) {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (index: number, digit: string) => {
    if (!/^\d*$/.test(digit)) return;
    const newValue = value.split('');
    newValue[index] = digit;
    const joined = newValue.join('').slice(0, length);
    onChange(joined);
    if (digit && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !value[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    onChange(pasted);
    if (pasted.length > 0) {
      inputRefs.current[Math.min(pasted.length, length - 1)]?.focus();
    }
  };

  return (
    <Box sx={{ display: 'flex', gap: { xs: 0.75, sm: 1.5 }, justifyContent: 'center', width: '100%' }}>
      {Array.from({ length }, (_, i) => (
        <Box
          key={i}
          component="input"
          ref={(el: HTMLInputElement | null) => { inputRefs.current[i] = el; }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={value[i] || ''}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange(i, e.target.value)}
          onKeyDown={(e: React.KeyboardEvent) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          sx={{
            width: { xs: 'clamp(38px, 12vw, 48px)', sm: 52 },
            height: { xs: 50, sm: 56 },
            textAlign: 'center',
            fontSize: '1.25rem',
            fontWeight: 600,
            fontFamily: '"Poppins", sans-serif',
            border: `2px solid ${value[i] ? BRAND.orange : '#E6E6E6'}`,
            borderRadius: { xs: '10px', sm: '14px' },
            outline: 'none',
            transition: 'all 0.2s ease',
            bgcolor: value[i] ? '#FFF8F5' : '#fff',
            '&:focus': {
              borderColor: BRAND.orange,
              boxShadow: `0 0 0 3px rgba(243,107,58,0.15)`,
            },
          }}
        />
      ))}
    </Box>
  );
}

export default function ForgotPasswordPage() {
  const { generateOtp, verifyOtp, resetPassword, isLoading } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [newPasswordValue, setNewPasswordValue] = useState('');
  const [countdown, setCountdown] = useState(45);
  const [resending, setResending] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const emailForm = useForm<EmailForm>({ resolver: yupResolver(emailSchema) });
  const resetForm = useForm<ResetForm>({ resolver: yupResolver(resetSchema) });

  useEffect(() => {
    if (activeStep === 1 && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [activeStep, countdown]);

  const handleEmailSubmit = async (data: EmailForm) => {
    try {
      await generateOtp(data.email);
      setEmail(data.email);
      setCountdown(45);
      setActiveStep(1);
    } catch {}
  };

  const handleOtpSubmit = async () => {
    if (otp.length !== 6) return;
    try {
      await verifyOtp(email, otp);
      setActiveStep(2);
    } catch {}
  };

  const handleResetSubmit = async (data: ResetForm) => {
    try {
      await resetPassword(email, otp, data.newPassword, data.confirmPassword);
      setIsSuccess(true);
    } catch {}
  };

  const handleResend = useCallback(async () => {
    if (countdown > 0) return;
    setResending(true);
    try {
      await generateOtp(email);
      setCountdown(45);
      toast.success('Verification code resent');
    } catch {}
    setResending(false);
  }, [countdown, email, generateOtp]);

  const stepLabels = ['Enter Email', 'Verify OTP', 'Reset Password'];

  const renderProgressDots = () => (
    <Box sx={{ display: 'flex', justifyContent: 'center', gap: { xs: 0.75, sm: 1.5 }, mb: { xs: 2.5, sm: 3.5 } }}>
      {stepLabels.map((_, i) => (
        <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: { xs: 32, sm: 36 },
              height: { xs: 32, sm: 36 },
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.8rem',
              fontWeight: 600,
              fontFamily: '"Poppins", sans-serif',
              transition: 'all 0.3s ease',
              bgcolor: i < activeStep ? BRAND.orange : i === activeStep ? BRAND.orange : '#E6E6E6',
              color: i <= activeStep ? '#fff' : '#999',
              boxShadow: i === activeStep ? `0 4px 12px rgba(243,107,58,0.3)` : 'none',
            }}
          >
            {i < activeStep ? <CheckIcon sx={{ fontSize: 18 }} /> : i + 1}
          </Box>
          {i < stepLabels.length - 1 && (
            <Box
              sx={{
                width: { xs: 24, sm: 40 },
                height: 2,
                bgcolor: i < activeStep ? BRAND.orange : '#E6E6E6',
                transition: 'background 0.3s ease',
              }}
            />
          )}
        </Box>
      ))}
    </Box>
  );

  if (isSuccess) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: `linear-gradient(135deg, ${BRAND.orange} 0%, ${BRAND.orangeDark} 50%, #d44a1a 100%)`,
          position: 'relative',
          overflow: 'hidden',
          p: 2,
        }}
      >
        <Box sx={{ position: 'absolute', top: '-10%', right: '-5%', width: 400, height: 400, borderRadius: '50%', background: 'rgba(255,255,255,0.06)', pointerEvents: 'none' }} />
        <Box sx={{ position: 'absolute', bottom: '-15%', left: '-8%', width: 500, height: 500, borderRadius: '50%', background: 'rgba(255,255,255,0.04)', pointerEvents: 'none' }} />

        <Card
          sx={{
            width: '100%',
            maxWidth: 460,
            borderRadius: '20px',
            boxShadow: '0 25px 80px rgba(0,0,0,0.2)',
            animation: 'fadeIn 0.5s ease-out',
            '@keyframes fadeIn': {
              '0%': { opacity: 0, transform: 'translateY(20px)' },
              '100%': { opacity: 1, transform: 'translateY(0)' },
            },
          }}
        >
          <CardContent sx={{ p: { xs: 3, sm: 5 }, textAlign: 'center' }}>
            <Box
              sx={{
                width: 80,
                height: 80,
                borderRadius: '50%',
                bgcolor: '#E8F5E9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 3,
                animation: 'scaleIn 0.4s ease-out 0.2s both',
                '@keyframes scaleIn': {
                  '0%': { transform: 'scale(0)', opacity: 0 },
                  '100%': { transform: 'scale(1)', opacity: 1 },
                },
              }}
            >
              <CheckIcon sx={{ fontSize: 40, color: '#4caf50' }} />
            </Box>

            <Typography
              variant="h5"
              sx={{
                fontFamily: '"Poppins", sans-serif',
                fontWeight: 600,
                color: BRAND.charcoal,
                mb: 1.5,
              }}
            >
              Password Reset Successfully
            </Typography>
            <Typography variant="body1" sx={{ color: '#888', mb: 4, lineHeight: 1.6 }}>
              Your password has been updated successfully.
            </Typography>

            <Button
              fullWidth
              component={RouterLink}
              to="/login"
              variant="contained"
              size="large"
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
              }}
            >
              Back to Login
            </Button>
          </CardContent>
        </Card>
      </Box>
    );
  }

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
      <Box sx={{ position: 'absolute', top: '-10%', right: '-5%', width: 400, height: 400, borderRadius: '50%', background: 'rgba(255,255,255,0.06)', pointerEvents: 'none' }} />
      <Box sx={{ position: 'absolute', bottom: '-15%', left: '-8%', width: 500, height: 500, borderRadius: '50%', background: 'rgba(255,255,255,0.04)', pointerEvents: 'none' }} />
      <Box sx={{ position: 'absolute', top: '20%', left: '10%', width: 150, height: 150, borderRadius: '30%', background: 'rgba(255,255,255,0.05)', transform: 'rotate(45deg)', pointerEvents: 'none' }} />
      <Box sx={{ position: 'absolute', bottom: '20%', right: '15%', width: 100, height: 100, borderRadius: '50%', background: 'rgba(255,255,255,0.04)', pointerEvents: 'none' }} />

      <Card
        sx={{
          width: '100%',
          maxWidth: 500,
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
          {/* Back to Login */}
          <Box sx={{ mb: { xs: 1.5, sm: 2 } }}>
            <Link
              component={RouterLink}
              to="/login"
              sx={{
                color: BRAND.orange,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.5,
                textDecoration: 'none',
                fontWeight: 500,
                fontSize: '0.875rem',
                '&:hover': { textDecoration: 'underline' },
              }}
            >
              <BackIcon fontSize="small" />
              Back to Login
            </Link>
          </Box>

          {/* Progress */}
          {renderProgressDots()}

          {/* Step 0: Email */}
          {activeStep === 0 && (
            <Box>
              <Typography
                variant="h5"
                sx={{
                  fontFamily: '"Poppins", sans-serif',
                  fontWeight: 600,
                  color: BRAND.charcoal,
                  mb: 1,
                }}
              >
                Forgot Password
              </Typography>
              <Typography variant="body2" sx={{ color: '#888', mb: { xs: 2.5, sm: 3.5 }, lineHeight: 1.6 }}>
                Enter your registered email address. We'll send you a verification code.
              </Typography>

              <form onSubmit={emailForm.handleSubmit(handleEmailSubmit)}>
                <TextField
                  fullWidth
                  label="Email Address"
                  {...emailForm.register('email')}
                  error={!!emailForm.formState.errors.email}
                  helperText={emailForm.formState.errors.email?.message}
                  sx={{ mb: 3 }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <EmailIcon sx={{ color: '#bbb' }} />
                      </InputAdornment>
                    ),
                  }}
                />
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
                    '&.Mui-disabled': {
                      background: `linear-gradient(135deg, ${BRAND.orange} 0%, ${BRAND.orangeDark} 100%)`,
                      opacity: 0.7,
                    },
                  }}
                >
                  {isLoading ? <CircularProgress size={22} color="inherit" /> : 'Send Verification Code'}
                </Button>
              </form>
            </Box>
          )}

          {/* Step 1: OTP */}
          {activeStep === 1 && (
            <Box>
              <Typography
                variant="h5"
                sx={{
                  fontFamily: '"Poppins", sans-serif',
                  fontWeight: 600,
                  color: BRAND.charcoal,
                  mb: 1,
                }}
              >
                Verify OTP
              </Typography>
              <Typography variant="body2" sx={{ color: '#888', mb: { xs: 2.5, sm: 3.5 }, lineHeight: 1.6, overflowWrap: 'anywhere' }}>
                Enter the 6-digit verification code sent to{' '}
                <strong style={{ color: BRAND.charcoal }}>{email}</strong>
              </Typography>

              <OtpInput value={otp} onChange={setOtp} />

              {/* Resend */}
              <Box sx={{ textAlign: 'center', mt: 3, mb: 3 }}>
                {countdown > 0 ? (
                  <Typography variant="body2" sx={{ color: '#999' }}>
                    Resend code in{' '}
                    <strong style={{ color: BRAND.orange }}>
                      00:{countdown.toString().padStart(2, '0')}
                    </strong>
                  </Typography>
                ) : (
                  <Link
                    component="button"
                    variant="body2"
                    onClick={handleResend}
                    disabled={resending}
                    sx={{
                      color: BRAND.orange,
                      fontWeight: 600,
                      textDecoration: 'none',
                      cursor: 'pointer',
                      '&:hover': { textDecoration: 'underline' },
                    }}
                  >
                    {resending ? 'Sending...' : 'Resend Code'}
                  </Link>
                )}
              </Box>

              <Button
                fullWidth
                variant="contained"
                size="large"
                disabled={otp.length !== 6 || isLoading}
                onClick={handleOtpSubmit}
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
                  '&.Mui-disabled': {
                    background: `linear-gradient(135deg, ${BRAND.orange} 0%, ${BRAND.orangeDark} 100%)`,
                    opacity: 0.5,
                  },
                }}
              >
                {isLoading ? <CircularProgress size={22} color="inherit" /> : 'Verify Code'}
              </Button>
            </Box>
          )}

          {/* Step 2: Reset Password */}
          {activeStep === 2 && (
            <Box>
              <Typography
                variant="h5"
                sx={{
                  fontFamily: '"Poppins", sans-serif',
                  fontWeight: 600,
                  color: BRAND.charcoal,
                  mb: 1,
                }}
              >
                Reset Password
              </Typography>
              <Typography variant="body2" sx={{ color: '#888', mb: { xs: 2, sm: 3 }, lineHeight: 1.6 }}>
                Create a new secure password.
              </Typography>

              <form onSubmit={resetForm.handleSubmit(handleResetSubmit)}>
                <TextField
                  fullWidth
                  label="New Password"
                  type={showPassword ? 'text' : 'password'}
                  {...resetForm.register('newPassword')}
                  error={!!resetForm.formState.errors.newPassword}
                  helperText={resetForm.formState.errors.newPassword?.message}
                  sx={{ mb: 0.75 }}
                  onChange={(e) => {
                    resetForm.register('newPassword').onChange(e);
                    setNewPasswordValue(e.target.value);
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <ResetIcon sx={{ color: '#bbb' }} />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" size="small" sx={{ color: '#999' }}>
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />



                <TextField
                  fullWidth
                  label="Confirm Password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  {...resetForm.register('confirmPassword')}
                  error={!!resetForm.formState.errors.confirmPassword}
                  helperText={resetForm.formState.errors.confirmPassword?.message}
                  sx={{ mb: 2, mt: 1 }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <ResetIcon sx={{ color: '#bbb' }} />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)} edge="end" size="small" sx={{ color: '#999' }}>
                          {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />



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
                    '&.Mui-disabled': {
                      background: `linear-gradient(135deg, ${BRAND.orange} 0%, ${BRAND.orangeDark} 100%)`,
                      opacity: 0.7,
                    },
                  }}
                >
                  {isLoading ? <CircularProgress size={22} color="inherit" /> : 'Reset Password'}
                </Button>
              </form>
            </Box>
          )}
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
