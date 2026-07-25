import React from 'react';
import { TextField } from '@mui/material';
import { FormField } from './FormField';

interface TextInputProps {
  id: string;
  label: string;
  error?: string;
  required?: boolean;
  fullWidth?: boolean;
  type?: React.InputHTMLAttributes<unknown>['type'];
  placeholder?: string;
  autoComplete?: string;
  multiline?: boolean;
  rows?: number;
  inputProps?: Record<string, unknown>;
  fieldProps: Record<string, unknown>;
}

export function TextInput({
  id,
  label,
  error,
  required,
  fullWidth,
  type = 'text',
  placeholder,
  autoComplete,
  multiline,
  rows,
  inputProps,
  fieldProps,
}: TextInputProps) {
  return (
    <FormField
      id={id}
      label={label}
      required={required}
      error={error}
      fullWidth={fullWidth}
      className={multiline ? 'textarea-field' : undefined}
      sx={multiline ? { position: 'relative', width: '100%', height: 'auto', minHeight: 0, mb: 3, overflow: 'visible' } : undefined}
    >
      <TextField
        id={id}
        fullWidth
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        multiline={multiline}
        rows={rows}
        error={!!error}
        size="small"
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        inputProps={multiline ? { ...inputProps, spellCheck: true } : inputProps}
        {...fieldProps}
        sx={{
          '& .MuiOutlinedInput-root': {
            minHeight: multiline ? 110 : 44,
            height: multiline ? 110 : 44,
            bgcolor: '#fff',
            alignItems: multiline ? 'flex-start' : 'center',
            borderRadius: '12px',
            padding: multiline ? '14px 48px 18px 16px' : undefined,
            transition: 'border-color 160ms ease, box-shadow 160ms ease',
            '& fieldset': { borderColor: error ? 'error.main' : '#cbd5e1', borderWidth: '1px' },
            '&:hover fieldset': { borderColor: error ? 'error.main' : '#98a2b3', borderWidth: '1px' },
            '&.Mui-focused fieldset': {
              borderColor: error ? 'error.main' : 'primary.main',
              borderWidth: '1px',
            },
            '&.Mui-focused': {
              bgcolor: '#fff',
              boxShadow: error ? '0 0 0 3px rgba(211, 47, 47, 0.12)' : '0 0 0 3px rgba(255, 102, 51, 0.15)',
            },
            '&.MuiInputBase-multiline': {
              overflow: 'visible',
            },
          },
          '& input': { fontSize: '0.92rem', px: 1.75 },
          '& textarea': {
            display: 'block',
            fontSize: '0.92rem',
            lineHeight: 1.5,
            padding: '0 !important',
            margin: 0,
            width: '100% !important',
            height: '78px !important',
            minHeight: '78px',
            maxHeight: '78px',
            boxSizing: 'border-box',
            overflowX: 'hidden',
            overflowY: 'auto',
            overflowWrap: 'anywhere',
            wordBreak: 'break-word',
            whiteSpace: 'pre-wrap',
            resize: 'none',
            color: '#111827',
            backgroundColor: '#fff !important',
          },
          '& .MuiInputBase-inputMultiline': {
            padding: '0 !important',
            boxSizing: 'border-box',
            backgroundColor: '#fff !important',
          },
        }}
      />
    </FormField>
  );
}
