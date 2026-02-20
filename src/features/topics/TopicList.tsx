import React, { useState } from 'react';
import { Box } from '@mui/material';
import { useKafka } from '../../store/KafkaContext';
import { Topic, TopicListProps, ConfigEntry } from './types';
import { useTopics } from './hooks/useTopics';
import { TopicHeader } from './components/TopicHeader';
import { TopicTable } from './components/TopicTable';
import { TopicViewDialog } from './components/TopicViewDialog';
import { TopicFormDialog } from './components/TopicFormDialog';
import { DeleteConfirmDialog } from './components/DeleteConfirmDialog';

const TopicList: React.FC<TopicListProps> = ({
    paginated = false,
    defaultPageSize = 10,
    refreshTrigger = 0,
    onTopicChange
}) => {
    const { activeCluster } = useKafka();
    const {
        topics,
        loading,
        saving,
        deleting,
        fetchingConfigs,
        topicConfigs,
        customConfigs,
        setCustomConfigs,
        fetchTopicConfigs,
        createTopic,
        deleteTopic,
        updateTopicConfigs
    } = useTopics(activeCluster?.id, refreshTrigger, onTopicChange);

    const [searchTerm, setSearchTerm] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(defaultPageSize);

    // Modal states
    const [createOpen, setCreateOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

    // Form states
    const [formTab, setFormTab] = useState(0);
    const [viewTab, setViewTab] = useState(0);
    const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
    const [topicName, setTopicName] = useState('');
    const [partitions, setPartitions] = useState<number | string>(1);
    const [replicationFactor, setReplicationFactor] = useState<number | string>(1);
    const [topicToDelete, setTopicToDelete] = useState<string | null>(null);
    const [newConfigKey, setNewConfigKey] = useState('');
    const [newConfigValue, setNewConfigValue] = useState('');

    const filteredTopics = topics.filter(t => t.name.toLowerCase().includes(searchTerm.toLowerCase()));

    const resetForm = () => {
        setTopicName('');
        setPartitions(1);
        setReplicationFactor(1);
        setCustomConfigs({});
        setFormTab(0);
        setNewConfigKey('');
        setNewConfigValue('');
    };

    const handleOpenCreate = () => {
        resetForm();
        setCreateOpen(true);
    };

    const handleCreate = async () => {
        try {
            const success = await createTopic(topicName, Number(partitions), Number(replicationFactor), customConfigs);
            if (success) {
                setCreateOpen(false);
                resetForm();
            }
        } catch (error) {
            alert(`Failed to create topic: ${error}`);
        }
    };

    const handleOpenEdit = async (topic: Topic) => {
        resetForm();
        setSelectedTopic(topic);
        setTopicName(topic.name);
        setPartitions(topic.partitions);
        setReplicationFactor(topic.replication_factor || 1);
        setEditOpen(true);
        const configs = await fetchTopicConfigs(topic.name);
        if (configs) {
            const editable: Record<string, string> = {};
            configs.forEach((c: ConfigEntry) => {
                if (!c.is_read_only) editable[c.name] = c.value;
            });
            setCustomConfigs(editable);
        }
    };

    const handleSave = async () => {
        if (!selectedTopic) return;
        try {
            const success = await updateTopicConfigs(selectedTopic.name, customConfigs);
            if (success) setEditOpen(false);
        } catch (error) {
            alert(`Failed to update configs: ${error}`);
        }
    };

    const handleViewDetails = async (topic: Topic) => {
        setSelectedTopic(topic);
        setViewOpen(true);
        setViewTab(0);
        await fetchTopicConfigs(topic.name);
    };

    const handleDeleteRequest = (name: string) => {
        setTopicToDelete(name);
        setDeleteConfirmOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!topicToDelete) return;
        try {
            await deleteTopic(topicToDelete);
            setDeleteConfirmOpen(false);
            setTopicToDelete(null);
        } catch (error) {
            alert(`Failed to delete topic: ${error}`);
        }
    };

    return (
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <TopicHeader
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
                onOpenCreate={handleOpenCreate}
                topicCount={filteredTopics.length}
            />

            <TopicTable
                topics={filteredTopics}
                loading={loading}
                onViewDetails={handleViewDetails}
                onEdit={handleOpenEdit}
                onDelete={handleDeleteRequest}
                paginated={paginated}
                page={page}
                rowsPerPage={rowsPerPage}
                onPageChange={(_, p) => setPage(p)}
                onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
            />

            <TopicViewDialog
                open={viewOpen}
                onClose={() => setViewOpen(false)}
                topic={selectedTopic}
                configs={topicConfigs}
                loadingConfigs={fetchingConfigs}
                viewTab={viewTab}
                onTabChange={setViewTab}
            />

            <TopicFormDialog
                open={createOpen || editOpen}
                isEdit={editOpen}
                onClose={() => { setCreateOpen(false); setEditOpen(false); }}
                onSubmit={editOpen ? handleSave : handleCreate}
                selectedTopic={selectedTopic}
                formTab={formTab}
                onTabChange={setFormTab}
                topicName={topicName}
                onTopicNameChange={setTopicName}
                partitions={partitions}
                onPartitionsChange={setPartitions}
                replicationFactor={replicationFactor}
                onReplicationFactorChange={setReplicationFactor}
                customConfigs={customConfigs}
                onConfigChange={(k, v) => setCustomConfigs(prev => ({ ...prev, [k]: v }))}
                onRemoveConfig={(k) => setCustomConfigs(prev => { const n = { ...prev }; delete n[k]; return n; })}
                saving={saving}
                fetchingConfigs={fetchingConfigs}
                newConfigKey={newConfigKey}
                onNewConfigKeyChange={setNewConfigKey}
                newConfigValue={newConfigValue}
                onNewConfigValueChange={setNewConfigValue}
                onAddAdvancedConfig={() => {
                    if (newConfigKey.trim()) {
                        setCustomConfigs(prev => ({ ...prev, [newConfigKey.trim()]: newConfigValue }));
                        setNewConfigKey('');
                        setNewConfigValue('');
                    }
                }}
            />

            <DeleteConfirmDialog
                open={deleteConfirmOpen}
                onClose={() => setDeleteConfirmOpen(false)}
                onConfirm={handleConfirmDelete}
                topicName={topicToDelete}
                deleting={deleting}
            />
        </Box>
    );
};

export default TopicList;
