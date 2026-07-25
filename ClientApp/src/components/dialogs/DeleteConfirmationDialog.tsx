import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  CircularProgress,
  IconButton,
} from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import CloseIcon from '@mui/icons-material/Close';

interface DeleteConfirmationDialogProps {
  open: boolean;
  title: string;
  itemName: string;
  onConfirm: () => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function DeleteConfirmationDialog({
  open,
  title = 'Delete Confirmation',
  itemName,
  onConfirm,
  onCancel,
  isLoading = false,
}: DeleteConfirmationDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={isLoading ? undefined : onCancel}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          boxShadow: '0 24px 70px rgba(17, 24, 39, 0.28)',
          overflow: 'hidden',
        },
      }}
      slotProps={{ backdrop: { sx: { backgroundColor: 'rgba(17, 24, 39, 0.62)' } } }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, px: 3, py: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Box sx={{ width: 38, height: 38, borderRadius: '50%', bgcolor: 'rgba(211, 47, 47, 0.1)', display: 'grid', placeItems: 'center' }}>
            <WarningAmberIcon color="error" sx={{ fontSize: 24 }} />
          </Box>
          <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 700 }}>
            {title}
          </Typography>
        </Box>
        <IconButton size="small" onClick={onCancel} disabled={isLoading} aria-label="Close">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ px: 3, py: 2.5 }}>
        <Typography variant="body1" sx={{ mb: 1, fontWeight: 600 }}>
          Delete {itemName ? `"${itemName}"` : 'this record'}?
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
          Are you sure you want to delete this item? This action cannot be undone.
        </Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider', gap: 1 }}>
        <Button onClick={onCancel} disabled={isLoading} color="inherit" sx={{ minWidth: 104, height: 44 }}>
          Cancel
        </Button>
        <Button
          onClick={onConfirm}
          disabled={isLoading}
          variant="contained"
          color="error"
          startIcon={isLoading ? <CircularProgress size={16} color="inherit" /> : null}
          sx={{ minWidth: 112, height: 44 }}
        >
          {isLoading ? 'Deleting...' : 'Delete'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
