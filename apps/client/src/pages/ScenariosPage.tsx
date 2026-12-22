// עמוד רשימת התרחישים: חיפוש, טבלה, מעבר בין דפים ופתיחת חלון ליצירת תרחיש חדש
import { useEffect, useState } from 'react';

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  LinearProgress,
  Stack,
  TablePagination,
  TextField,
  Typography,
} from '@mui/material';

import NewScenarioDialog from '../components/dialogs/NewScenarioDialog';
import ScenarioTable from '../components/tables/ScenarioTable';
import { useGetScenariosQuery } from '../services/api/scenariosApi';

interface ScenariosPageProps {
  isAdminView?: boolean;
}

// בתוך עמוד הניהול לא מציגים את עמודת התפקיד, כי המנהל לא בהכרח חבר בתרחיש
export default function ScenariosPage({ isAdminView = false }: ScenariosPageProps) {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);

  // ממתין רגע אחרי שהמשתמש מפסיק להקליד, ורק אז מחפש
  useEffect(() => {
    const timeout = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timeout);
  }, [searchInput]);

  const {
    currentData,
    isFetching,
    isError,
    refetch,
  } = useGetScenariosQuery({
    page,
    limit,
    ...(search ? { search } : {}),
  });

  const scenarios = currentData?.data ?? [];
  const total = currentData?.meta.total ?? 0;

  return (
    <Box sx={{ p: 3 }}>
      <Stack spacing={3}>
        <Stack
          direction="row"
          spacing={2}
          sx={{
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Typography variant={isAdminView ? 'h5' : 'h4'} component={isAdminView ? 'h2' : 'h1'}>
            Scenarios
          </Typography>

          <Button
            variant="contained"
            onClick={() => setIsCreateDialogOpen(true)}
          >
            New Scenario
          </Button>
        </Stack>

        <TextField
          label="Search scenarios"
          placeholder="Search by name or description"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          size="small"
          fullWidth
          sx={{ maxWidth: 450 }}
        />

        {isFetching && !currentData && (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              py: 6,
            }}
          >
            <CircularProgress />
          </Box>
        )}

        {isFetching && currentData && <LinearProgress />}

        {isError && (
          <Alert
            severity="error"
            action={
              <Button
                color="inherit"
                size="small"
                onClick={() => refetch()}
              >
                Retry
              </Button>
            }
          >
            Failed to load scenarios.
          </Alert>
        )}

        {!isFetching && !isError && scenarios.length === 0 && (
          <Alert severity="info">
            {search
              ? 'No scenarios match your search.'
              : 'No scenarios yet. Create your first scenario.'}
          </Alert>
        )}

        {scenarios.length > 0 && (
          <ScenarioTable scenarios={scenarios} showRole={!isAdminView} />
        )}

        {currentData && total > 0 && (
          <TablePagination
            component="div"
            count={total}
            page={page - 1}
            rowsPerPage={limit}
            rowsPerPageOptions={[10, 20, 50, 100]}
            onPageChange={(_, newPage) => {
              setPage(newPage + 1);
            }}
            onRowsPerPageChange={(event) => {
              setLimit(Number(event.target.value));
              setPage(1);
            }}
          />
        )}
      </Stack>

      <NewScenarioDialog
        open={isCreateDialogOpen}
        onClose={() => setIsCreateDialogOpen(false)}
      />
    </Box>
  );
}