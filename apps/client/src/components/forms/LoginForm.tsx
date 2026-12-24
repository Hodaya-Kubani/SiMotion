// טופס ההתחברות: שם משתמש או אימייל, וסיסמה, בדיקת תקינות והצגת שגיאות
import { Alert, Box, Button, Stack } from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import AuthTextField from './AuthTextField';
import LineIcon from '../../graphics/LineIcon';
import { useLoginMutation } from '../../services/api/authApi';
import {
  ApiErrorCode,
  loginSchema,
  type LoginInput,
} from '@simotion/shared';

export default function LoginForm() {
  const navigate = useNavigate();
  const [login, { isLoading }] = useLoginMutation();

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      identifier: '',
      password: '',
    },
  });

  // שולח את פרטי ההתחברות לשרת ומציג הודעה ברורה אם ההתחברות נכשלה
  const onSubmit = async (values: LoginInput) => {
    try {
      await login(values).unwrap();
    } catch (error) {
      let message = 'Login failed. Please try again.';

      if (error && typeof error === 'object' && 'data' in error) {
        const data = error.data;

        if (data && typeof data === 'object' && 'code' in data) {

          switch (data.code) {
            case ApiErrorCode.INVALID_CREDENTIALS:
              message = 'Invalid username, email or password.';
              break;

            case ApiErrorCode.ACCOUNT_PENDING:
              navigate('/pending-approval');
              return;

            case ApiErrorCode.ACCOUNT_REJECTED:
              message = 'Your account access has been denied.';
              break;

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
      <Stack spacing={2.5}>
        {errors.root?.server && <Alert severity="error">{errors.root.server.message}</Alert>}

        <Controller
          name="identifier"
          control={control}
          render={({ field: { ref, ...field } }) => (
            <AuthTextField
              {...field}
              inputRef={ref}
              icon="person"
              label="Username or email"
              autoComplete="username"
              disabled={isLoading}
              error={!!errors.identifier}
              helperText={errors.identifier && 'Enter a valid username or email.'}
            />
          )}
        />

        <Controller
          name="password"
          control={control}
          render={({ field: { ref, ...field } }) => (
            <AuthTextField
              {...field}
              inputRef={ref}
              icon="lock"
              label="Password"
              type="password"
              autoComplete="current-password"
              disabled={isLoading}
              error={!!errors.password}
              helperText={
                errors.password?.type === 'too_small'
                  ? 'Enter your password.'
                  : errors.password?.message
              }
            />
          )}
        />

        <Button
          type="submit"
          variant="contained"
          size="large"
          fullWidth
          disabled={isLoading}
          endIcon={<LineIcon name="arrow" />}
        >
          {isLoading ? 'Signing in...' : 'Sign in'}
        </Button>
      </Stack>
    </Box>
  );
}
