import { Alert, Box, Button, Stack, TextField } from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginInput } from '@simotion/shared';
import { useLoginMutation } from '../../services/api/authApi';

export default function LoginForm() {
  const [login, { isLoading }] = useLoginMutation();

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginInput) => {
    try {
      const response = await login(values).unwrap();

      if (response.data.user.isBlocked) {
        setError('root.server', {
          message: 'Your account is blocked.',
        });
      }
    } catch (error) {
      let message = 'Login failed. Please try again.';

      if (error && typeof error === 'object' && 'data' in error) {
        const data = error.data;

        if (data && typeof data === 'object' && 'code' in data) {
          switch (data.code) {
            case 'INVALID_CREDENTIALS':
              message = 'Invalid email or password.';
              break;
            case 'USER_BLOCKED':
              message = 'Your account is blocked.';
              break;
            case 'VALIDATION_ERROR':
              message = 'Please check your input.';
              break;
            case 'TOO_MANY_REQUESTS':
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

        <Controller
          name="email"
          control={control}
          render={({ field: { ref, ...field } }) => (
            <TextField
              {...field}
              inputRef={ref}
              label="Email"
              type="email"
              autoComplete="email"
              fullWidth
              disabled={isLoading}
              error={!!errors.email}
              helperText={errors.email?.message}
            />
          )}
        />

        <Controller
          name="password"
          control={control}
          render={({ field: { ref, ...field } }) => (
            <TextField
              {...field}
              inputRef={ref}
              label="Password"
              type="password"
              autoComplete="current-password"
              fullWidth
              disabled={isLoading}
              error={!!errors.password}
              helperText={errors.password?.message}
            />
          )}
        />

        <Button type="submit" variant="contained" fullWidth disabled={isLoading}>
          {isLoading ? 'Signing in...' : 'Sign in'}
        </Button>
      </Stack>
    </Box>
  );
}
