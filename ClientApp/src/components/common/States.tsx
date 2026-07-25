import React from 'react';
import {
  Box,
  Typography,
  Paper,
  Skeleton,
  Stack,
} from '@mui/material';
import InboxIcon from '@mui/icons-material/Inbox';

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export function EmptyState({
  title = 'No data found',
  description = 'There are no records to display.',
  icon,
  action,
}: EmptyStateProps) {
  return (
    <Paper
      sx={{
        p: 4,
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        minHeight: 200,
        justifyContent: 'center',
      }}
    >
      {icon || <InboxIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />}
      <Typography variant="h6" color="text.secondary" gutterBottom>
        {title}
      </Typography>
      <Typography variant="body2" color="text.disabled" sx={{ mb: 2 }}>
        {description}
      </Typography>
      {action}
    </Paper>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  description = 'An error occurred while loading data.',
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <Paper
      sx={{
        p: 4,
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        minHeight: 200,
        justifyContent: 'center',
      }}
    >
      <Typography variant="h6" color="error" gutterBottom>
        {title}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {description}
      </Typography>
      {onRetry && (
        <Box
          component="button"
          onClick={onRetry}
          sx={{
            border: '1px solid',
            borderColor: 'primary.main',
            color: 'primary.main',
            bgcolor: 'transparent',
            px: 3,
            py: 1,
            borderRadius: 1,
            cursor: 'pointer',
            '&:hover': { bgcolor: 'primary.main', color: 'white' },
          }}
        >
          Retry
        </Box>
      )}
    </Paper>
  );
}

export function TableSkeleton({ rows = 5, columns = 5 }: { rows?: number; columns?: number }) {
  return (
    <Box sx={{ p: 2 }}>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <Stack key={rowIndex} direction="row" spacing={2} sx={{ mb: 2 }}>
          {Array.from({ length: columns }).map((_, colIndex) => (
            <Skeleton
              key={colIndex}
              variant="rounded"
              height={40}
              sx={{ flex: 1, borderRadius: 1 }}
            />
          ))}
        </Stack>
      ))}
    </Box>
  );
}

export function PageSkeleton() {
  return (
    <Box sx={{ p: 3 }}>
      <Skeleton variant="rounded" width={200} height={40} sx={{ mb: 2 }} />
      <Skeleton variant="rounded" width={300} height={20} sx={{ mb: 3 }} />
      <Skeleton variant="rounded" width="100%" height={50} sx={{ mb: 2 }} />
      <Skeleton variant="rounded" width="100%" height={400} />
    </Box>
  );
}
