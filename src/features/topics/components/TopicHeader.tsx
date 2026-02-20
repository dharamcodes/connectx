import React from 'react';
import { Stack, TextField, InputAdornment, Button, Typography, Box } from '@mui/material';
import { SearchRounded as SearchIcon, AddRounded as AddIcon } from '@mui/icons-material';

interface TopicHeaderProps {
    searchTerm: string;
    onSearchChange: (value: string) => void;
    onOpenCreate: () => void;
    topicCount: number;
}

export const TopicHeader: React.FC<TopicHeaderProps> = ({
    searchTerm,
    onSearchChange,
    onOpenCreate,
    topicCount
}) => {
    return (
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="space-between" alignItems={{ xs: 'stretch', sm: 'center' }} sx={{ mb: 2 }}>
            <Box>
                <Typography variant="h6" fontWeight={700}>Topics</Typography>
                <Typography variant="caption" color="text.secondary">{topicCount} topics total</Typography>
            </Box>
            <Stack direction="row" spacing={1.5}>
                <TextField
                    placeholder="Search topics..."
                    value={searchTerm}
                    onChange={(e) => onSearchChange(e.target.value)}
                    sx={{ width: { xs: '100%', sm: 280 }, '& .MuiInputBase-root': { minHeight: 44 } }}
                    autoComplete="off"
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                            </InputAdornment>
                        ),
                    }}
                />
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={onOpenCreate}
                    sx={{
                        fontWeight: 700,
                        textTransform: 'none',
                        px: 2,
                        borderRadius: 1,
                        bgcolor: 'primary.main',
                        '&:hover': { bgcolor: 'primary.dark' }
                    }}
                >
                    New Topic
                </Button>
            </Stack>
        </Stack>
    );
};
