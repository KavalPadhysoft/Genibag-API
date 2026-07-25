import React from 'react';
import { Chip, ChipProps } from '@mui/material';

interface StatusBadgeProps {
  isActive: boolean | null | undefined;
  activeText?: string;
  inactiveText?: string;
}

export function StatusBadge({ isActive, activeText = 'Active', inactiveText = 'Inactive' }: StatusBadgeProps) {
  return (
    <Chip
      label={isActive ? activeText : inactiveText}
      size="small"
      variant="filled"
      sx={{
        fontWeight: 600,
        fontSize: '0.75rem',
        borderRadius: '8px',
        height: 26,
        bgcolor: isActive ? 'rgba(76, 175, 80, 0.1)' : 'rgba(244, 67, 54, 0.1)',
        color: isActive ? 'success.dark' : 'error.dark',
        border: '1px solid',
        borderColor: isActive ? 'rgba(76, 175, 80, 0.2)' : 'rgba(244, 67, 54, 0.2)',
        '& .MuiChip-label': { px: 1.25 },
      }}
    />
  );
}
