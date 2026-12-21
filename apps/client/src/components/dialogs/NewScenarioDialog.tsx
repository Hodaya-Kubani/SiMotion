import { useState } from 'react';
import { Dialog, DialogContent, DialogTitle } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import type { CreateScenarioData } from '@simotion/shared';

import ScenarioForm from '../forms/ScenarioForm';
import { useCreateScenarioMutation } from '../../services/api/scenariosApi';

interface NewScenarioDialogProps {
  open: boolean;
  onClose: () => void;
}

export default function NewScenarioDialog({
  open,
  onClose,
}: NewScenarioDialogProps) {
  const navigate = useNavigate();

  const [createScenario, { isLoading }] = useCreateScenarioMutation();

  const [errorMessage, setErrorMessage] = useState('');

  const handleClose = () => {
    if (isLoading) return;

    setErrorMessage('');
    onClose();
  };

  const handleSubmit = async (values: CreateScenarioData) => {
    setErrorMessage('');

    try {
      const response = await createScenario(values).unwrap();

      onClose();
      navigate(`/scenarios/${response.data.id}`);
    } catch (error) {
      let message = 'Failed to create scenario. Please try again.';

      if (error && typeof error === 'object' && 'status' in error) {
        switch (error.status) {
          case 401:
            message = 'Your session has expired. Please sign in again.';
            break;

          case 403:
            message = 'You do not have permission to create a scenario.';
            break;

          case 422:
            message = 'Please check the scenario details.';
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
      maxWidth="sm"
      aria-labelledby="new-scenario-title"
    >
      <DialogTitle id="new-scenario-title">
        Create new scenario
      </DialogTitle>

      <DialogContent>
        <ScenarioForm
          onSubmit={handleSubmit}
          onCancel={handleClose}
          isLoading={isLoading}
          errorMessage={errorMessage}
        />
      </DialogContent>
    </Dialog>
  );
}