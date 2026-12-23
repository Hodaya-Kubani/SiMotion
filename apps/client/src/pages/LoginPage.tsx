// עמוד ההתחברות: מציג את טופס ההתחברות והודעות על חשבון שממתין לאישור או נדחה
// משתמש שכבר מחובר מועבר הלאה אוטומטית
import { Alert, Box, CircularProgress, Link, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import { Link as RouterLink, Navigate, useLocation } from 'react-router-dom';
import { SystemRole } from '@simotion/shared';
import LoginForm from '../components/forms/LoginForm';
import AuthCard from '../components/layout/AuthCard';
import { AUTH_BACKGROUND } from '../graphics/authBackground';
import { useGetCurrentUserQuery } from '../services/api/authApi';
import type { RootState } from '../store/store';

export default function LoginPage() {
  const location = useLocation();
  const { user, status } = useSelector((state: RootState) => state.auth);

  const { isLoading, isFetching } = useGetCurrentUserQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  const from = location.state?.from;

  const isAdmin = user?.systemRole === SystemRole.ADMIN;

  // לאן עוברים אחרי ההתחברות: לעמוד שביקשו קודם אם הכתובת בטוחה
  // אחרת מנהל עובר לעמוד הניהול, וכל השאר לרשימת התרחישים
  const destination =
    typeof from === 'string' &&
      from !== '/' &&
      from.startsWith('/') &&
      !from.startsWith('//') &&
      !from.includes('\\') &&
      (isAdmin || !/^\/admin(?:[/?#]|$)/.test(from))
      ? from
      : isAdmin
        ? '/admin'
        : '/scenarios';

  if (isLoading) {
    return (
      <Box
        sx={{
          display: 'grid',
          placeItems: 'center',
          minHeight: '100dvh',
          background: AUTH_BACKGROUND,
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (status === 'authenticated' && !isFetching) {
    return <Navigate to={destination} replace />;
  }

  return (
    <AuthCard title="Sign in to your account">
      {status === 'pending' && (
        <Alert severity="info">
          Your account is awaiting administrator approval. Please try again later.
        </Alert>
      )}

      {status === 'rejected' && (
        <Alert severity="error">
          Your account access has been denied.
        </Alert>
      )}

      <LoginForm />

      <Typography variant="body2" color="textSecondary" align="center">
        Don&apos;t have an account?{' '}
        <Link component={RouterLink} to="/register">
          Register
        </Link>
      </Typography>
    </AuthCard>
  );
}
