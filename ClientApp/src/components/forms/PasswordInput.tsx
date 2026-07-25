import React, { useState } from 'react';
import { IconButton, InputAdornment } from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { TextInput } from './TextInput';

interface PasswordInputProps {
  id: string;
  label: string;
  error?: string;
  required?: boolean;
  placeholder?: string;
  autoComplete?: string;
  fieldProps: Record<string, unknown>;
}

export function PasswordInput({ id, label, error, required, placeholder, autoComplete, fieldProps }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <TextInput
      id={id}
      label={label}
      error={error}
      required={required}
      type={visible ? 'text' : 'password'}
      placeholder={placeholder}
      autoComplete={autoComplete}
      fieldProps={{
        ...fieldProps,
        InputProps: {
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                edge="end"
                size="small"
                onClick={() => setVisible((value) => !value)}
                aria-label={visible ? `Hide ${label}` : `Show ${label}`}
              >
                {visible ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  );
}
