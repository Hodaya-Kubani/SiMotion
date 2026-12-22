// טופס ההרשמה: כל פרטי המשתמש, כולל הזנת הסיסמה פעמיים לאימות
import { Alert, Box, Button, Stack, TextField } from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { ApiErrorCode, registerSchema } from '@simotion/shared';
import { useRegisterMutation } from '../../services/api/authApi';

// כללי הבדיקה המשותפים עם השרת, בתוספת בדיקה ששתי הסיסמאות זהות
const registerFormSchema = registerSchema
  .extend({ confirmPassword: z.string().min(1, 'Please confirm your password.') })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
    // מציג את השגיאה הזו גם כשיש שגיאות בשדות אחרים
    when: () => true,
  });

type RegisterFormValues = z.infer<typeof registerFormSchema>;

// הגדרת השדות בטופס, וההודעה שמוצגת כשהערך לא תקין
const fields: {
  name: keyof RegisterFormValues;
  label: string;
  type: string;
  autoComplete: string;
  invalidMessage?: string;
}[] = [
  {
    name: 'firstName',
    label: 'First name',
    type: 'text',
    autoComplete: 'given-name',
    invalidMessage: 'Enter a first name of up to 50 characters.',
  },
  {
    name: 'lastName',
    label: 'Last name',
    type: 'text',
    autoComplete: 'family-name',
    invalidMessage: 'Enter a last name of up to 50 characters.',
  },
  {
    name: 'username',
    label: 'Username',
    type: 'text',
    autoComplete: 'username',
    invalidMessage: 'Use 3-30 English letters, numbers, dots, hyphens or underscores.',
  },
  {
    name: 'email',
    label: 'Email',
    type: 'email',
    autoComplete: 'email',
    invalidMessage: 'Enter a valid email address.',
  },
  { name: 'password', label: 'Password', type: 'password', autoComplete: 'new-password' },
  {
    name: 'confirmPassword',
    label: 'Confirm password',
    type: 'password',
    autoComplete: 'new-password',
  },
];

export default function RegisterForm() {
  const navigate = useNavigate();
  const [register, { isLoading }] = useRegisterMutation();

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  // שולח את פרטי ההרשמה בלי שדה האימות, ומעביר לעמוד ההמתנה לאישור
  const onSubmit = async (values: RegisterFormValues) => {
    try {
      await register({
        firstName: values.firstName,
        lastName: values.lastName,
        username: values.username,
        email: values.email,
        password: values.password,
      }).unwrap();

      navigate('/pending-approval', { replace: true });
    } catch (error) {
      let message = 'Registration failed. Please try again.';

      if (error && typeof error === 'object' && 'data' in error) {
        const data = error.data;

        if (data && typeof data === 'object' && 'code' in data) {
          switch (data.code) {
            case ApiErrorCode.EMAIL_TAKEN:
              setError('email', { type: 'server', message: 'This email is already registered.' });
              return;

            case ApiErrorCode.USERNAME_TAKEN:
              setError('username', { type: 'server', message: 'This username is already taken.' });
              return;

            case ApiErrorCode.VALIDATION_ERROR:
              message = 'Please check your input.';
              break;

            case ApiErrorCode.TOO_MANY_REQUESTS:
              message = 'Too many attempts. Please try again later.';
              break;
          }
        }
      }

      setError('root.server', { message });
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <Stack spacing={3}>
        {errors.root?.server && <Alert severity="error">{errors.root.server.message}</Alert>}

        {fields.map(({ name, label, type, autoComplete, invalidMessage }) => {
          const error = errors[name];

          return (
            <Controller
              key={name}
              name={name}
              control={control}
              render={({ field: { ref, ...field } }) => (
                <TextField
                  {...field}
                  inputRef={ref}
                  label={label}
                  type={type}
                  autoComplete={autoComplete}
                  fullWidth
                  disabled={isLoading}
                  error={!!error}
                  helperText={
                    error && error.type !== 'server'
                      ? (invalidMessage ?? error.message)
                      : error?.message
                  }
                />
              )}
            />
          );
        })}

        <Button type="submit" variant="contained" fullWidth disabled={isLoading}>
          {isLoading ? 'Creating account...' : 'Create account'}
        </Button>
      </Stack>
    </Box>
  );
}
