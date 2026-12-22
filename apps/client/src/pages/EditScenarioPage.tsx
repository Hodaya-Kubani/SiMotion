// עמוד עריכת תרחיש: טוען את התרחיש הקיים, בודק הרשאה ומאפשר לשנות ולשמור
// כולל טיפול במקרה שמישהו אחר שינה את התרחיש בזמן העריכה
import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from '@mui/material';

import { Link, useNavigate, useParams } from 'react-router-dom';
import { skipToken } from '@reduxjs/toolkit/query';

import {
  ApiErrorCode,
  updateScenarioSchema,
  type CreateScenarioData,
  type ScenarioResponse,
  type UpdateScenarioInput,
} from '@simotion/shared';

import ScenarioForm from '../components/forms/ScenarioForm';
import { useAppSelector } from '../hooks/reduxHooks';
import { canEditScenario } from '../utils/scenarioPermissions';

import {
  useGetScenarioByIdQuery,
  useUpdateScenarioMutation,
} from '../services/api/scenariosApi';

interface EditScenarioFormProps {
  scenario: ScenarioResponse & { version?: number };
  onReload: () => Promise<boolean>;
}

// טופס העריכה עצמו, כולל השמירה והודעות השגיאה
function EditScenarioForm({
  scenario,
  onReload,
}: EditScenarioFormProps) {
  const navigate = useNavigate();

  const [original] = useState(scenario);
  const [errorMessage, setErrorMessage] = useState('');
  const [hasConflict, setHasConflict] = useState(false);
  const [isReloading, setIsReloading] = useState(false);

  const [updateScenario, { isLoading }] =
    useUpdateScenarioMutation();

  const initialValues: CreateScenarioData = {
    name: original.name,
    description: original.description,
    durationMs: original.durationMs,
  };

  // שולח לשרת רק את השדות שהשתנו, ומזהה אם התרחיש שונה בינתיים
  const handleSubmit = async (values: CreateScenarioData) => {
    if (original.version === undefined || hasConflict) return;

    setErrorMessage('');

    const changes: UpdateScenarioInput = {};

    if (values.name !== original.name) {
      changes.name = values.name;
    }

    if (values.description !== original.description) {
      changes.description = values.description;
    }

    if (values.durationMs !== original.durationMs) {
      changes.durationMs = values.durationMs;
    }

    const result = updateScenarioSchema.safeParse(changes);

    if (!result.success) {
      setErrorMessage('Please make at least one valid change.');
      return;
    }

    try {
      await updateScenario({
        id: original.id,
        version: original.version,
        data: result.data,
      }).unwrap();

      navigate(`/scenarios/${original.id}`);
    } catch (error) {
      let message = 'Failed to update scenario. Please try again.';

      if (error && typeof error === 'object' && 'status' in error) {
        const data = 'data' in error ? error.data : undefined;

        const code =
          data && typeof data === 'object' && 'code' in data
            ? data.code
            : undefined;

        if (
          error.status === 409 &&
          code === ApiErrorCode.VERSION_CONFLICT
        ) {
          setHasConflict(true);
          return;
        }

        switch (error.status) {
          case 401:
            message = 'Your session has expired.';
            break;

          case 403:
            message = 'You do not have permission to edit this scenario.';
            break;

          case 404:
            message = 'Scenario not found.';
            break;

          case 422:
            message =
              code === ApiErrorCode.EVENTS_OUT_OF_RANGE
                ? 'The new duration excludes existing scheduled events.'
                : 'Please check the scenario details.';
            break;

          case 'FETCH_ERROR':
            message = 'Unable to connect to the server.';
            break;
        }
      }

      setErrorMessage(message);
    }
  };

  // טוען את הגרסה העדכנית אחרי שהמשתמש מאשר לוותר על השינויים שלו
  const handleReload = async () => {
    const confirmed = window.confirm(
      'Reloading will discard your local changes. Continue?',
    );

    if (!confirmed) return;

    setIsReloading(true);

    const success = await onReload();

    if (!success) {
      setErrorMessage('Failed to reload the latest scenario.');
      setIsReloading(false);
    }
  };

  return (
    <Stack spacing={3}>
      {original.version === undefined && (
        <Alert severity="warning">
          Scenario version is unavailable. Saving is disabled.
        </Alert>
      )}

      {hasConflict && (
        <Alert
          severity="warning"
          action={
            <Button
              color="inherit"
              size="small"
              disabled={isReloading}
              onClick={handleReload}
            >
              Reload latest version
            </Button>
          }
        >
          This scenario has been modified since you started editing.
          Your local changes have been preserved.
        </Alert>
      )}

      <ScenarioForm
        initialValues={initialValues}
        onSubmit={handleSubmit}
        onCancel={() => navigate(`/scenarios/${original.id}`)}
        isLoading={isLoading || isReloading}
        errorMessage={errorMessage}
        saveDisabled={hasConflict || original.version === undefined}
      />
    </Stack>
  );
}

// העמוד הראשי: מטפל בטעינה, בשגיאות ובהרשאות לפני הצגת הטופס
export default function EditScenarioPage() {
  const { id } = useParams<{ id: string }>();

  const user = useAppSelector((state) => state.auth.user);

  const [formRevision, setFormRevision] = useState(0);

  const {
    currentData,
    isFetching,
    isError,
    refetch,
  } = useGetScenarioByIdQuery(id ?? skipToken);

  const scenario = currentData?.data;

  // מביא שוב את התרחיש מהשרת ופותח טופס חדש עם הנתונים העדכניים
  const handleReload = async (): Promise<boolean> => {
    try {
      const response = await refetch().unwrap();

      if (response.data.version === undefined) {
        return false;
      }

      setFormRevision((current) => current + 1);

      return true;
    } catch {
      return false;
    }
  };

  if (isFetching && !scenario) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!scenario) {
    return (
      <Stack spacing={2} sx={{ p: 3 }}>
        <Alert severity="error">
          {isError ? 'Failed to load scenario.' : 'Scenario not found.'}
        </Alert>

        <Button component={Link} to="/scenarios">
          Back to scenarios
        </Button>
      </Stack>
    );
  }

  if (!user || !canEditScenario(user.systemRole, scenario.myRole)) {
    return (
      <Stack spacing={2} sx={{ p: 3 }}>
        <Alert severity="error">
          You do not have permission to edit this scenario.
        </Alert>

        <Button component={Link} to="/scenarios">
          Back to scenarios
        </Button>
      </Stack>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Stack spacing={3} sx={{ maxWidth: 700 }}>
        <Typography variant="h4" component="h1">
          Edit scenario
        </Typography>

        <Paper variant="outlined" sx={{ p: 3 }}>
          <EditScenarioForm
            key={`${scenario.id}-${formRevision}`}
            scenario={scenario}
            onReload={handleReload}
          />
        </Paper>
      </Stack>
    </Box>
  );
}