import React from 'react';
import {
    Stack, TextField, MenuItem, Tabs, Tab, InputAdornment, IconButton
} from '@mui/material';
import { VisibilityRounded as VisibilityIcon, VisibilityOffRounded as VisibilityOffIcon } from '@mui/icons-material';
import { PROTOCOLS, SASL_MECHANISMS } from '../types';

interface ClusterFormProps {
    name: string;
    onNameChange: (val: string) => void;
    env: string;
    onEnvChange: (val: string) => void;
    bootstrap: string;
    onBootstrapChange: (val: string) => void;
    protocol: string;
    onProtocolChange: (val: any) => void;
    tabIndex: number;
    onTabIndexChange: (val: number) => void;
    saslMech: string;
    onSaslMechChange: (val: string) => void;
    saslUser: string;
    onSaslUserChange: (val: string) => void;
    saslPass: string;
    onSaslPassChange: (val: string) => void;
    showPassword: boolean;
    onShowPasswordToggle: () => void;
}

export const ClusterForm: React.FC<ClusterFormProps> = ({
    name, onNameChange,
    env, onEnvChange,
    bootstrap, onBootstrapChange,
    protocol, onProtocolChange,
    tabIndex, onTabIndexChange,
    saslMech, onSaslMechChange,
    saslUser, onSaslUserChange,
    saslPass, onSaslPassChange,
    showPassword, onShowPasswordToggle
}) => {
    return (
        <Stack spacing={2.5} sx={{ pt: 1 }}>
            <Stack spacing={2}>
                <TextField label="Cluster Name" fullWidth value={name} onChange={e => onNameChange(e.target.value)} placeholder="My Production Cluster" sx={{ '& .MuiInputBase-root': { minHeight: 52 } }} />
                <TextField label="Environment" fullWidth value={env} onChange={e => onEnvChange(e.target.value)} placeholder="e.g. production, staging" sx={{ '& .MuiInputBase-root': { minHeight: 52 } }} />
                <TextField label="Bootstrap Servers" fullWidth value={bootstrap} onChange={e => onBootstrapChange(e.target.value)} placeholder="localhost:9092" helperText="Comma-separated brokers" sx={{ '& .MuiInputBase-root': { minHeight: 52 } }} />
            </Stack>

            <Tabs value={tabIndex} onChange={(_, n) => onTabIndexChange(n)} variant="fullWidth" sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <Tab label="Standard" sx={{ fontSize: '0.75rem', minHeight: 44 }} />
                <Tab label="SASL Auth" sx={{ fontSize: '0.75rem', minHeight: 44 }} />
            </Tabs>

            {tabIndex === 0 && (
                <TextField select label="Security Protocol" fullWidth value={protocol} onChange={e => onProtocolChange(e.target.value)} sx={{ '& .MuiInputBase-root': { minHeight: 52 } }}>
                    {PROTOCOLS.map(p => <MenuItem key={p} value={p}>{p.toUpperCase()}</MenuItem>)}
                </TextField>
            )}

            {tabIndex === 1 && (
                <Stack spacing={2}>
                    <TextField select label="SASL Mechanism" fullWidth value={saslMech} onChange={e => onSaslMechChange(e.target.value)} sx={{ '& .MuiInputBase-root': { minHeight: 52 } }}>
                        {SASL_MECHANISMS.map(m => <MenuItem key={m.value} value={m.value}>{m.label}</MenuItem>)}
                    </TextField>
                    <TextField label="Username" fullWidth value={saslUser} onChange={e => onSaslUserChange(e.target.value)} sx={{ '& .MuiInputBase-root': { minHeight: 52 } }} />
                    <TextField
                        label="Password"
                        type={showPassword ? 'text' : 'password'}
                        fullWidth
                        value={saslPass}
                        onChange={e => onSaslPassChange(e.target.value)}
                        InputProps={{
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton onClick={onShowPasswordToggle} edge="end" size="small">
                                        {showPassword ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                                    </IconButton>
                                </InputAdornment>
                            )
                        }}
                        sx={{ '& .MuiInputBase-root': { minHeight: 52 } }}
                    />
                </Stack>
            )}
        </Stack>
    );
};
