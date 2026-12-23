// עמוד הבית: ברכה אישית, קיצור ליצירת תרחיש וגישה מהירה לתרחישים
// למנהל מערכת מוצגת גם תזכורת על חשבונות שמחכים לאישור
import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Container,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Paper,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import { Link } from 'react-router-dom';
import { AccountStatus, SystemRole } from '@simotion/shared';
import NewScenarioDialog from '../components/dialogs/NewScenarioDialog';
import { useAppSelector } from '../hooks/reduxHooks';
import { useGetUsersQuery } from '../services/api/adminApi';
import { useGetScenariosQuery } from '../services/api/scenariosApi';

export default function HomePage() {
  const user = useAppSelector((state) => state.auth.user);
  const isAdmin = user?.systemRole === SystemRole.ADMIN;

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const { data, isLoading, isError, refetch } = useGetScenariosQuery({ page: 1, limit: 5 });

  // רק מנהל מבקש מהשרת את מספר החשבונות שמחכים לאישור
  const { data: pendingUsers } = useGetUsersQuery(
    { status: AccountStatus.PENDING, page: 1, limit: 1 },
    { skip: !isAdmin, refetchOnMountOrArgChange: true },
  );

  const scenarios = data?.data ?? [];
  const total = data?.meta.total ?? 0;
  const pendingCount = pendingUsers?.meta.total ?? 0;

  return (
    <Container maxWidth="md" sx={{ py: { xs: 4, md: 7 } }}>
      <Stack spacing={4}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{ justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' } }}
        >
          <Typography variant="h4" component="h1" sx={{ overflowWrap: 'anywhere' }}>
            Welcome, {user?.firstName}
          </Typography>

          <Button
            variant="contained"
            size="large"
            onClick={() => setIsCreateDialogOpen(true)}
            sx={{ flexShrink: 0 }}
          >
            New scenario
          </Button>
        </Stack>

        {isAdmin && pendingCount > 0 && (
          <Alert
            severity="warning"
            action={
              <Button component={Link} to="/admin?status=PENDING" color="inherit" size="small">
                Review
              </Button>
            }
          >
            {pendingCount === 1
              ? '1 account is waiting for approval.'
              : `${pendingCount} accounts are waiting for approval.`}
          </Alert>
        )}

        <Box component="section">
          <Stack
            direction="row"
            sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}
          >
            <Typography variant="h6" component="h2">
              {isAdmin ? 'All scenarios' : 'Your scenarios'}
            </Typography>

            {total > 0 && (
              <Button component={Link} to="/scenarios">
                View all ({total})
              </Button>
            )}
          </Stack>

          {isError && (
            <Alert
              severity="error"
              action={
                <Button color="inherit" size="small" onClick={() => refetch()}>
                  Retry
                </Button>
              }
            >
              Failed to load scenarios.
            </Alert>
          )}

          {isLoading && <Skeleton variant="rounded" height={210} />}

          {data && scenarios.length === 0 && (
            <Paper variant="outlined" sx={{ p: 4 }}>
              <Typography color="text.secondary">
                No scenarios yet. Create your first one to get started.
              </Typography>
            </Paper>
          )}

          {scenarios.length > 0 && (
            <Paper variant="outlined">
              <List disablePadding>
                {scenarios.map((scenario, index) => (
                  <ListItem
                    key={scenario.id}
                    disablePadding
                    divider={index < scenarios.length - 1}
                  >
                    <ListItemButton component={Link} to={`/scenarios/${scenario.id}`}>
                      <ListItemText
                        primary={scenario.name}
                        secondary={`Updated ${new Date(scenario.updatedAt).toLocaleString('en-GB')}`}
                        slotProps={{ primary: { noWrap: true, sx: { fontWeight: 600 } } }}
                      />

                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ ml: 2, flexShrink: 0 }}
                      >
                        {Number((scenario.durationMs / 60_000).toFixed(2))} min
                      </Typography>
                    </ListItemButton>
                  </ListItem>
                ))}
              </List>
            </Paper>
          )}
        </Box>
      </Stack>

      <NewScenarioDialog open={isCreateDialogOpen} onClose={() => setIsCreateDialogOpen(false)} />
    </Container>
  );
}
