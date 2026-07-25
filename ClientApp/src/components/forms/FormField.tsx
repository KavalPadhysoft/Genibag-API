import React from 'react';
import { Box, FormHelperText, InputLabel } from '@mui/material';
import type { SxProps, Theme } from '@mui/material/styles';

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  fullWidth?: boolean;
  className?: string;
  sx?: SxProps<Theme>;
  children: React.ReactNode;
}

export function FormField({ id, label, required = false, error, fullWidth = false, className, sx, children }: FormFieldProps) {
  const isTextareaField = className === 'textarea-field';

  return (
    <Box className={className} sx={{ gridColumn: fullWidth ? '1 / -1' : undefined, minWidth: 0, ...sx }}>
      <InputLabel
        className={isTextareaField ? 'textarea-label' : undefined}
        htmlFor={id}
        shrink={false}
        sx={{
          display: 'block',
          width: '100%',
          position: 'static',
          transform: 'none',
          pt: isTextareaField ? 0 : '10px',
          mb: isTextareaField ? 1 : 0.75,
          fontSize: isTextareaField ? '0.875rem' : '0.76rem',
          fontWeight: 700,
          lineHeight: isTextareaField ? '20px' : 1.2,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          color: error ? 'error.main' : '#98a2b3',
          overflow: 'visible',
        }}
      >
        {label}{required && <Box component="span" sx={{ color: 'error.main' }}> *</Box>}
      </InputLabel>
      {children}
      <FormHelperText
        id={`${id}-error`}
        error={!!error}
        sx={{
          mx: 0,
          mt: 0.45,
          minHeight: 15,
          fontSize: '0.78rem',
          lineHeight: '15px',
          visibility: error ? 'visible' : 'hidden',
        }}
      >
        {error || ' '}
      </FormHelperText>
    </Box>
  );
}
