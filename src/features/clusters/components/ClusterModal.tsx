import React, { useState, useEffect } from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions, Button, CircularProgress, alpha
} from '@mui/material';
import { ClusterForm } from './ClusterForm';
import { Cluster, INITIAL_FORM_STATE } from '../types';

interface ClusterModalProps {
    open: boolean;
    onClose: () => void;
    onSave: (cluster: Cluster, isEdit: boolean) => Promise<void>;
    clusterToEdit: Cluster | null;
}

export const ClusterModal: React.FC<ClusterModalProps> = ({ open, onClose, onSave, clusterToEdit }) => {
    const [form, setForm] = useState(INITIAL_FORM_STATE);
    const [showPassword, setShowPassword] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (open) {
            if (clusterToEdit) {
                const authType = clusterToEdit.auth && typeof clusterToEdit.auth === 'object'
                    ? (Object.keys(clusterToEdit.auth)[0] || 'SaslScram512')
                    : 'None';

                let user = '', pass = '';
                if (clusterToEdit.auth && typeof clusterToEdit.auth === 'object') {
                    const authObj: any = Object.values(clusterToEdit.auth)[0];
                    user = authObj?.username || '';
                    pass = authObj?.password || '';
                }

                setForm({
                    name: clusterToEdit.name,
                    env: clusterToEdit.environment,
                    bootstrap: clusterToEdit.bootstrap_servers,
                    protocol: clusterToEdit.security_protocol as any,
                    tabIndex: authType === 'None' ? 0 : 1,
                    saslMech: authType === 'None' ? 'SaslScram512' : authType,
                    saslUser: user,
                    saslPass: pass,
                });
            } else {
                setForm(INITIAL_FORM_STATE);
            }
        }
    }, [open, clusterToEdit]);

    const handleSave = async () => {
        setSaving(true);
        try {
            let authPayload: any = 'None';
            if (form.tabIndex === 1) {
                const creds = { username: form.saslUser, password: form.saslPass };
                if (form.saslMech === 'SaslPlain') authPayload = { SaslPlain: creds };
                else if (form.saslMech === 'SaslScram512') authPayload = { SaslScram512: creds };
            }

            const config: Cluster = {
                id: clusterToEdit?.id || Math.random().toString(36).substring(2, 9),
                name: form.name,
                bootstrap_servers: form.bootstrap,
                environment: form.env,
                security_protocol: form.protocol,
                auth: authPayload
            };

            await onSave(config, !!clusterToEdit);
            onClose();
        } catch (error) {
            alert('Failed to save cluster: ' + error);
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle sx={{ fontWeight: 800 }}>{clusterToEdit ? 'Edit Cluster' : 'Add New Cluster'}</DialogTitle>
            <DialogContent sx={{ p: 4, bgcolor: (theme) => alpha(theme.palette.background.default, 0.4) }}>
                <ClusterForm
                    {...form}
                    onNameChange={v => setForm(f => ({ ...f, name: v }))}
                    onEnvChange={v => setForm(f => ({ ...f, env: v }))}
                    onBootstrapChange={v => setForm(f => ({ ...f, bootstrap: v }))}
                    onProtocolChange={v => setForm(f => ({ ...f, protocol: v }))}
                    onTabIndexChange={v => setForm(f => ({ ...f, tabIndex: v }))}
                    onSaslMechChange={v => setForm(f => ({ ...f, saslMech: v }))}
                    onSaslUserChange={v => setForm(f => ({ ...f, saslUser: v }))}
                    onSaslPassChange={v => setForm(f => ({ ...f, saslPass: v }))}
                    showPassword={showPassword}
                    onShowPasswordToggle={() => setShowPassword(!showPassword)}
                />
            </DialogContent>
            <DialogActions sx={{ p: 3 }}>
                <Button onClick={onClose}>Cancel</Button>
                <Button onClick={handleSave} variant="contained" disabled={saving || !form.name || !form.bootstrap}>
                    {saving ? <CircularProgress size={24} /> : clusterToEdit ? 'Save Changes' : 'Add Cluster'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};
