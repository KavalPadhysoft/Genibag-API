import React from 'react';
import { Box, Typography, Button, Paper } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
      }}
    >
      <Paper sx={{ p: 6, textAlign: 'center', maxWidth: 480, borderRadius: 3 }}>
        <Typography variant="h1" sx={{ fontSize: '6rem', fontWeight: 700, color: 'primary.main', lineHeight: 1 }}>
          404
        </Typography>
        <Typography variant="h5" fontWeight={600} sx={{ mt: 2 }}>
          Page Not Found
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 3 }}>
          The page you are looking for does not exist or has been moved.
        </Typography>
        <Button variant="contained" component={RouterLink} to="/dashboard">
          Back to Dashboard
        </Button>
      </Paper>
    </Box>
  );
}

export function AccessDeniedPage() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
      }}
    >
      <Paper sx={{ p: 6, textAlign: 'center', maxWidth: 480, borderRadius: 3 }}>
        <Typography variant="h1" sx={{ fontSize: '6rem', fontWeight: 700, color: 'error.main', lineHeight: 1 }}>
          403
        </Typography>
        <Typography variant="h5" fontWeight={600} sx={{ mt: 2 }}>
          Access Denied
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 3 }}>
          You do not have permission to access this page.
        </Typography>
        <Button variant="contained" component={RouterLink} to="/dashboard">
          Back to Dashboard
        </Button>
      </Paper>
    </Box>
  );
}
