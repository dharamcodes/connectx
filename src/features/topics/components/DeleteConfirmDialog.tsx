import React from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    CircularProgress
} from '@mui/material';
import {
    Delete as DeleteIcon,
    InfoOutlined as InfoIcon
} from '@mui/icons-material';

interface DeleteConfirmDialogProps {
    open: boolean;
    onClose: () => void;
    onConfirm: () => void;
    topicName: string | null;
    deleting: boolean;
}

export const DeleteConfirmDialog: React.FC<DeleteConfirmDialogProps> = ({
    open,
    onClose,
    onConfirm,
    topicName,
    deleting
}) => {
    return (
        <Dialog open={open} onClose={() => !deleting && onClose()}>
            <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.5, pb: 1 }}>
                <DeleteIcon color="error" />
                <Typography variant="h6">Delete Topic?</Typography>
            </DialogTitle>
            <DialogContent>
                <Typography variant="body2" sx={{ mb: 2 }}>
                    Are you sure you want to delete the topic <strong>{topicName}</strong>?
                </Typography>
                <Typography variant="caption" color="error.main" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, fontWeight: 600 }}>
                    <InfoIcon sx={{ fontSize: 16 }} />
                    THIS ACTION CANNOT BE UNDONE.
                </Typography>
            </DialogContent>
            <DialogActions sx={{ p: 2, pt: 1 }}>
                <Button onClick={onClose} disabled={deleting}>Cancel</Button>
                <Button onClick={onConfirm} color="error" variant="contained" disabled={deleting} startIcon={deleting ? <CircularProgress size={16} color="inherit" /> : <DeleteIcon />}>
                    {deleting ? 'Deleting...' : 'Delete Topic'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};
