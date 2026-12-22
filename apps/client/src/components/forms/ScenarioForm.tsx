// טופס פרטי התרחיש: שם, תיאור ומשך זמן
// אותו טופס משמש גם ליצירת תרחיש חדש וגם לעריכת תרחיש קיים
import { Alert, Box, Button, Stack, TextField } from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import {
    createScenarioSchema,
    MAX_DURATION_MS,
    MIN_DURATION_MS,
    type CreateScenarioData,
} from '@simotion/shared';

const MS_PER_MINUTE = 60_000;

// כללי הבדיקה של הטופס: המשתמש מזין דקות, וכאן הן מומרות לאלפיות שנייה
const scenarioFormSchema = createScenarioSchema.extend({
    durationMs: z
        .string()
        .trim()
        .min(1, 'Duration is required.')
        .transform((value) => Math.round(Number(value) * MS_PER_MINUTE))
        .pipe(createScenarioSchema.shape.durationMs),
});

type ScenarioFormInput = z.input<typeof scenarioFormSchema>;

interface ScenarioFormProps {
  initialValues?: CreateScenarioData;
  onSubmit: (values: CreateScenarioData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
  errorMessage?: string;
  saveDisabled?: boolean;
}

// אם התקבלו ערכים התחלתיים הטופס במצב עריכה, אחרת הוא במצב יצירה
export default function ScenarioForm({
  initialValues,
  onSubmit,
  onCancel,
  isLoading = false,
  errorMessage,
  saveDisabled = false,
}: ScenarioFormProps) {
    const isEditing = Boolean(initialValues);

    const {
        control,
        handleSubmit,
        formState: { errors, isSubmitting, isDirty },
    } = useForm<ScenarioFormInput, unknown, CreateScenarioData>({
        resolver: zodResolver(scenarioFormSchema),
        defaultValues: {
            name: initialValues?.name ?? '',
            description: initialValues?.description ?? '',
            durationMs: initialValues
                ? String(initialValues.durationMs / MS_PER_MINUTE)
                : '',
        },
    });

    const isBusy = isLoading || isSubmitting;

    return (
        <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <Stack spacing={3}>
                {errorMessage && (
                    <Alert severity="error">{errorMessage}</Alert>
                )}

                <Controller
                    name="name"
                    control={control}
                    render={({ field: { ref, ...field } }) => (
                        <TextField
                            {...field}
                            inputRef={ref}
                            label="Scenario name"
                            required
                            fullWidth
                            autoFocus
                            disabled={isBusy}
                            error={!!errors.name}
                            helperText={errors.name?.message}
                        />
                    )}
                />

                <Controller
                    name="description"
                    control={control}
                    render={({ field: { ref, ...field } }) => (
                        <TextField
                            {...field}
                            inputRef={ref}
                            label="Description"
                            multiline
                            minRows={3}
                            fullWidth
                            disabled={isBusy}
                            error={!!errors.description}
                            helperText={errors.description?.message}
                        />
                    )}
                />

                <Controller
                    name="durationMs"
                    control={control}
                    render={({ field: { ref, ...field } }) => (
                        <TextField
                            {...field}
                            inputRef={ref}
                            label="Duration (minutes)"
                            type="number"
                            required
                            fullWidth
                            disabled={isBusy}
                            slotProps={{
                                htmlInput: {
                                    min: MIN_DURATION_MS / MS_PER_MINUTE,
                                    max: MAX_DURATION_MS / MS_PER_MINUTE,
                                    step: 'any',
                                },
                            }}
                            error={!!errors.durationMs}
                            helperText={
                                errors.durationMs
                                    ? 'Enter a duration between 1 second and 24 hours.'
                                    : 'Enter the simulation duration in minutes.'
                            }
                        />
                    )}
                />

                <Stack direction="row" spacing={2} sx={{ justifyContent: 'flex-end' }}>          <Button
                    type="button"
                    variant="outlined"
                    onClick={onCancel}
                    disabled={isBusy}
                >
                    Cancel
                </Button>

                    <Button
                        type="submit"
                        variant="contained"
                        disabled={isBusy || saveDisabled || (isEditing && !isDirty)}
                    >
                        {isBusy
                            ? 'Saving...'
                            : isEditing
                                ? 'Save changes'
                                : 'Create scenario'}
                    </Button>
                </Stack>
            </Stack>
        </Box>
    );
}