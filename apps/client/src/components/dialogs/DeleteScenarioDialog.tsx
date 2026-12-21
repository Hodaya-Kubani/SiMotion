// חלון אישור למחיקת תרחיש כולל טיפול בשגיאות שרת והחזרה לרשימת התרחישים
import { useState } from 'react';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
} from '@mui/material';

import { useNavigate } from 'react-router-dom';
import { useDeleteScenarioMutation } from '../../services/api/scenariosApi';
import { ApiErrorCode } from '@simotion/shared';

interface DeleteScenarioDialogProps {
  open: boolean;
  onClose: () => void;
  scenarioId: string;
  scenarioName: string;
}

export default function DeleteScenarioDialog({
  open,
  onClose,
  scenarioId,
  scenarioName,
}: DeleteScenarioDialogProps) {
  const navigate = useNavigate();
  const [deleteScenario, { isLoading }] = useDeleteScenarioMutation();
  const [errorMessage, setErrorMessage] = useState('');

  // חוסם סגירה בזמן מחיקה כדי למנוע מצב לא עקבי
  const handleClose = () => {
    if (isLoading) return;

    setErrorMessage('');
    onClose();
  };

  
  // מפעיל מחיקה ומנווט לרשימה תוך החלפת היסטוריה כדי למנוע חזרה לעמוד שנמחק
  const handleDelete = async () => {
    if (isLoading) return;

    setErrorMessage('');

    try {
      await deleteScenario(scenarioId).unwrap();

      onClose();
      navigate('/scenarios', { replace: true });
    } catch (error) {
      let message = 'Failed to delete scenario. Please try again.';

      if (error && typeof error === 'object' && 'status' in error) {
        const data = 'data' in error ? error.data : undefined;

        const code =
          data && typeof data === 'object' && 'code' in data
            ? data.code
            : undefined;
        // תרגום קודי שגיאה מהשרת להודעות ברורות למשתמש כולל חסימה אם הרצה פעילה
        switch (error.status) {
          case 401:
            message = 'Your session has expired.';
            break;

          case 403:
            message = 'You do not have permission to delete this scenario.';
            break;

          case 404:
            message = 'Scenario not found.';
            break;

          case 409:
            if (code === ApiErrorCode.RUN_ACTIVE) {
              message =
                'Stop the active simulation before deleting this scenario.';
            }
            break;

          case 'FETCH_ERROR':
            message = 'Unable to connect to the server.';
            break;
        }
      }

      setErrorMessage(message);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="xs"
      aria-labelledby="delete-scenario-title"
      aria-describedby="delete-scenario-description"
    >
      <DialogTitle id="delete-scenario-title">
        Delete scenario
      </DialogTitle>

      <DialogContent>
        <Stack spacing={2}>
          <DialogContentText
            id="delete-scenario-description"
            sx={{ overflowWrap: 'anywhere' }}
          >
            Are you sure you want to delete "{scenarioName}"?
            This action cannot be undone.
          </DialogContentText>

          {errorMessage && (
            <Alert severity="error">{errorMessage}</Alert>
          )}
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button
          onClick={handleClose}
          disabled={isLoading}
          autoFocus
        >
          Cancel
        </Button>

        <Button
          onClick={handleDelete}
          color="error"
          variant="contained"
          disabled={isLoading}
        >
          {isLoading ? 'Deleting...' : 'Delete'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}