// עמוד פרטי תרחיש: מציג את כל המידע על תרחיש אחד
// כפתורי העריכה והמחיקה מופיעים רק למי שיש הרשאה
import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    Divider,
    Paper,
    Stack,
    Typography,
} from '@mui/material';

import { Link, useParams } from 'react-router-dom';
import { skipToken } from '@reduxjs/toolkit/query';
import { useAppSelector } from '../hooks/reduxHooks';
import { canEditScenario, canDeleteScenario } from '../utils/scenarioPermissions';
import { useGetScenarioByIdQuery } from '../services/api/scenariosApi';
import { useState } from 'react';
import DeleteScenarioDialog from '../components/dialogs/DeleteScenarioDialog';

export default function ScenarioDetailsPage() {
    const { id } = useParams<{ id: string }>();
    const user = useAppSelector((state) => state.auth.user);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

    const {
        currentData,
        isFetching,
        isError,
        error,
        refetch,
    } = useGetScenarioByIdQuery(id ?? skipToken);

    const scenario = currentData?.data;

    if (isFetching && !scenario) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                <CircularProgress />
            </Box>
        );
    }

    if (isError || !scenario) {
        const status = error && 'status' in error ? error.status : undefined;

        let message = 'Failed to load scenario.';

        if (status === 403) {
            message = 'You do not have permission to view this scenario.';
        } else if (status === 404 || !id) {
            message = 'Scenario not found.';
        } else if (status === 401) {
            message = 'Your session has expired. Please sign in again.';
        }

        return (
            <Stack spacing={2} sx={{ p: 3 }}>
                <Alert severity="error">{message}</Alert>

                <Stack direction="row" spacing={2}>
                    <Button component={Link} to="/scenarios">
                        Back to scenarios
                    </Button>

                    {id && status !== 403 && status !== 404 && (
                        <Button variant="outlined" onClick={() => refetch()}>
                            Retry
                        </Button>
                    )}
                </Stack>
            </Stack>
        );
    }

    return (
        <Box sx={{ p: 3 }}>
            <Stack spacing={3}>
                <Box>
                    <Button component={Link} to="/scenarios">
                        Back to scenarios
                    </Button>
                </Box>

                <Stack
                    direction="row"
                    spacing={2}
                    sx={{ alignItems: 'center' }}
                >
                    <Typography
                        variant="h4"
                        component="h1"
                        sx={{ overflowWrap: 'anywhere' }}
                    >
                        {scenario.name}
                    </Typography>

                    {scenario.myRole && (
                        <Chip
                            label={scenario.myRole}
                            color="primary"
                            variant="outlined"
                        />
                    )}
                    {user && canEditScenario(user.systemRole, scenario.myRole) && (
                        <Button
                            component={Link}
                            to={`/scenarios/${scenario.id}/edit`}
                            variant="contained"
                        >
                            Edit scenario
                        </Button>
                    )}
                    {user && canDeleteScenario(user.systemRole, scenario.myRole) && (
                        <Button
                            variant="outlined"
                            color="error"
                            onClick={() => setIsDeleteDialogOpen(true)}
                        >
                            Delete scenario
                        </Button>
                    )}
                </Stack>

                <Paper variant="outlined" sx={{ p: 3 }}>
                    <Stack spacing={3}>
                        <Typography variant="h6">
                            Scenario details
                        </Typography>

                        <Divider />

                        <Box>
                            <Typography variant="subtitle2" color="text.secondary">
                                Description
                            </Typography>

                            <Typography
                                sx={{
                                    whiteSpace: 'pre-wrap',
                                    overflowWrap: 'anywhere',
                                }}
                            >
                                {scenario.description || 'No description provided.'}
                            </Typography>
                        </Box>

                        <Box>
                            <Typography variant="subtitle2" color="text.secondary">
                                Duration
                            </Typography>

                            <Typography>
                                {Number((scenario.durationMs / 60_000).toFixed(2))} minutes
                            </Typography>
                        </Box>

                        <Box>
                            <Typography variant="subtitle2" color="text.secondary">
                                Created at
                            </Typography>

                            <Typography>
                                {new Date(scenario.createdAt).toLocaleString('en-GB')}
                            </Typography>
                        </Box>

                        <Box>
                            <Typography variant="subtitle2" color="text.secondary">
                                Last updated
                            </Typography>

                            <Typography>
                                {new Date(scenario.updatedAt).toLocaleString('en-GB')}
                            </Typography>
                        </Box>
                    </Stack>
                </Paper>
                {user && canDeleteScenario(user.systemRole, scenario.myRole) && (
                    <DeleteScenarioDialog
                        key={scenario.id}
                        open={isDeleteDialogOpen}
                        onClose={() => setIsDeleteDialogOpen(false)}
                        scenarioId={scenario.id}
                        scenarioName={scenario.name}
                    />
                )}
            </Stack>
        </Box>
    );
}