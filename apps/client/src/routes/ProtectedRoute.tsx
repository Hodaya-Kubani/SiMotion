// שומר על העמודים שדורשים התחברות: בודק מול השרת שהמשתמש מחובר והחשבון שלו מאושר
// מי שלא מחובר מועבר לעמוד ההתחברות
import { Alert, Box, Button, CircularProgress } from '@mui/material';
import { useSelector } from 'react-redux';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useGetCurrentUserQuery } from '../services/api/authApi';
import type { RootState } from '../store/store';
import { AccountStatus } from '@simotion/shared';

export default function ProtectedRoute() {
  const location = useLocation();
  const { user, status } = useSelector((state: RootState) => state.auth);

  const { isFetching, refetch } = useGetCurrentUserQuery(undefined, {
    refetchOnMountOrArgChange: true,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });

  // מסך הטעינה מוצג רק בבדיקה הראשונה
  // בדיקות חוזרות רצות ברקע, כדי שלא יאבדו שינויים שעוד לא נשמרו
  if (!user && (isFetching || status === 'checking')) {
    return (
      <Box sx={{ display: 'grid', placeItems: 'center', minHeight: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!user && status === 'error') {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">Unable to verify your session.</Alert>
        <Button onClick={() => refetch()}>Try again</Button>
      </Box>
    );
  }

  if (!user || user.accountStatus !== AccountStatus.APPROVED) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname + location.search + location.hash,
        }}
      />
    );
  }

  return <Outlet />;
}
