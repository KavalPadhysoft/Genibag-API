import React from 'react';
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

interface FormModalProps {
  open: boolean;
  title: string;
  children: React.ReactNode;
  onClose: () => void;
  onSubmit: () => void;
  isSubmitting?: boolean;
  submitText?: string;
  submittingText?: string;
  maxWidth?: 'sm' | 'md' | 'lg';
}

export function FormModal({
  open,
  title,
  children,
  onClose,
  onSubmit,
  isSubmitting = false,
  submitText = 'Save',
  submittingText = 'Saving...',
  maxWidth = 'md',
}: FormModalProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Dialog
      open={open}
      onClose={isSubmitting ? undefined : onClose}
      maxWidth={maxWidth}
      fullWidth
      fullScreen={isMobile}
      PaperProps={{
        sx: {
          width: { xs: 'calc(100vw - 20px)', sm: maxWidth === 'sm' ? 640 : 720 },
          maxWidth: 'calc(100vw - 32px)',
          maxHeight: { xs: 'calc(100dvh - 20px)', sm: '90vh' },
          borderRadius: { xs: 3, sm: '22px' },
          boxShadow: '0 26px 80px rgba(17, 24, 39, 0.28)',
          overflow: 'hidden',
        },
      }}
      slotProps={{
        backdrop: {
          sx: { backgroundColor: 'rgba(17, 24, 39, 0.62)' },
        },
      }}
    >
      <DialogTitle
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: { xs: 2, sm: 3 },
          py: { xs: 1.75, sm: 2 },
          bgcolor: 'background.paper',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Typography variant="h6" sx={{ fontSize: '1.1rem', fontWeight: 700 }}>
          {title}
        </Typography>
        <IconButton onClick={onClose} disabled={isSubmitting} size="small" aria-label="Close">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent
        sx={{
          px: { xs: 2, sm: 3 },
          pt: { xs: '34px', sm: '38px' },
          pb: { xs: 1.25, sm: 1.5 },
          flex: '0 1 auto',
          minHeight: 0,
          overflowX: 'visible',
          overflowY: 'auto',
        }}
      >
        <Box
          component="form"
          noValidate
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
            columnGap: { md: 2 },
            rowGap: { xs: 0.5, sm: 0.75 },
            alignItems: 'start',
            mt: { xs: 0.25, sm: 0.5 },
            overflow: 'visible',
            '& > form': {
              gridColumn: '1 / -1',
            },
          }}
        >
          {children}
        </Box>
      </DialogContent>

      <DialogActions
        sx={{
          position: 'sticky',
          bottom: 0,
          zIndex: 2,
          px: { xs: 2, sm: 3 },
          py: { xs: 1.5, sm: 1.5 },
          bgcolor: 'background.paper',
          borderTop: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Stack direction={{ xs: 'column-reverse', sm: 'row' }} spacing={1.25} sx={{ width: '100%', justifyContent: 'flex-end' }}>
          <Button onClick={onClose} disabled={isSubmitting} fullWidth={isMobile}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={onSubmit}
            disabled={isSubmitting}
            fullWidth={isMobile}
            startIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : null}
            sx={{ minWidth: 132, height: 48 }}
          >
            {isSubmitting ? submittingText : submitText}
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
}
