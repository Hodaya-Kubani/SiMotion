// עמוד ההתחברות: מציג את טופס ההתחברות והודעות על חשבון שממתין לאישור או נדחה
// משתמש שכבר מחובר מועבר הלאה אוטומטית
import { Alert, Box, CircularProgress, Container, Paper, Stack, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import LoginForm from '../components/forms/LoginForm';
import { useGetCurrentUserQuery } from '../services/api/authApi';
import type { RootState } from '../store/store';

export default function LoginPage() {
  const location = useLocation();
  const status = useSelector((state: RootState) => state.auth.status);

  const { isLoading, isFetching } = useGetCurrentUserQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  const from = location.state?.from;

  // לאן עוברים אחרי ההתחברות: לעמוד שביקשו קודם אם הכתובת בטוחה, אחרת לרשימת התרחישים
  const destination =
    typeof from === 'string' &&
      from.startsWith('/') &&
      !from.startsWith('//') &&
      !from.includes('\\')
      ? from
      : '/scenarios';

  if (isLoading) {
    return (
      <Box sx={{ display: 'grid', placeItems: 'center', minHeight: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (status === 'authenticated' && !isFetching) {
    return <Navigate to={destination} replace />;
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        backgroundColor: 'background.default',
      }}
    >
      <Container maxWidth="xs">
        <Paper elevation={3} sx={{ p: 4 }}>
          <Stack spacing={3}>
            <Typography variant="h4" align="center">
              SiMotion
            </Typography>

            <Typography variant="h6" align="center">
              Sign in to your account
            </Typography>

            {status === 'pending' && (
              <Alert severity="info">
                Your account is awaiting administrator approval.
              </Alert>
            )}

            {status === 'rejected' && (
              <Alert severity="error">
                Your account access has been denied.
              </Alert>
            )}

            <LoginForm />
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
}
