import React from 'react';
import { Stack, TextField, InputAdornment, Button } from '@mui/material';
import { SearchRounded as SearchIcon, AddRounded as AddIcon } from '@mui/icons-material';

interface TopicHeaderProps {
    searchTerm: string;
    onSearchChange: (value: string) => void;
    onOpenCreate: () => void;
}

export const TopicHeader: React.FC<TopicHeaderProps> = ({
    searchTerm,
    onSearchChange,
    onOpenCreate
}) => {
    return (
        <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            justifyContent="space-between"
            alignItems={{ xs: 'stretch', md: 'center' }}
            sx={{ mb: 1.5 }}
        >
            <TextField
                placeholder="Search topics by name..."
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                sx={{
                    width: { xs: '100%', md: 320 },
                    '& .MuiInputBase-root': {
                        height: 40,
                        backgroundColor: 'background.paper',
                        borderRadius: 2,
                        fontSize: '0.875rem'
                    },
                    '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'divider',
                        transition: 'border-color 0.2s'
                    },
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'primary.main'
                    }
                }}
                autoComplete="off"
                InputProps={{
                    startAdornment: (
                        <InputAdornment position="start">
                            <SearchIcon sx={{ color: 'text.disabled', fontSize: 18 }} />
                        </InputAdornment>
                    ),
                }}
            />

            <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={onOpenCreate}
                sx={{
                    height: 40,
                    fontWeight: 800,
                    textTransform: 'none',
                    px: 3,
                    borderRadius: 2,
                    boxShadow: 'none',
                    '&:hover': { boxShadow: 'none' }
                }}
            >
                Create Topic
            </Button>
        </Stack>
    );
};
