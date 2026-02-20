import React from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography, alpha } from '@mui/material';

interface ClusterDeleteDialogProps {
    open: boolean;
    onClose: () => void;
    onConfirm: () => void;
    clusterName: string;
    loading: boolean;
}

export const ClusterDeleteDialog: React.FC<ClusterDeleteDialogProps> = ({
    open, onClose, onConfirm, clusterName, loading
}) => {
    return (
        <Dialog open={open} onClose={() => !loading && onClose()}>
            <DialogTitle sx={{ fontWeight: 800 }}>Delete Cluster?</DialogTitle>
            <DialogContent sx={{ p: 3, bgcolor: (theme) => alpha(theme.palette.background.default, 0.4) }}>
                <Typography variant="body2">
                    Are you sure you want to remove <strong>{clusterName}</strong> from your configuration?
                </Typography>
                <Typography variant="caption" color="error.main" sx={{ display: 'block', mt: 1, fontWeight: 700 }}>
                    This action will also disconnect you if currently active.
                </Typography>
            </DialogContent>
            <DialogActions sx={{ p: 2 }}>
                <Button onClick={onClose} disabled={loading}>Cancel</Button>
                <Button onClick={onConfirm} color="error" variant="contained" disabled={loading}>
                    {loading ? 'Deleting...' : 'Delete Cluster'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};
