// המבנה הקבוע של האתר אחרי התחברות: סרגל עליון עם תפריט, ומתחתיו תוכן העמוד הנוכחי
import { Alert, AppBar, Box, Button, Toolbar, Typography } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { SystemRole } from '@simotion/shared';
import { useLogoutMutation } from '../../services/api/authApi';
import { baseApi } from '../../services/api/baseApi';
import type { AppDispatch, RootState } from '../../store/store';

export default function AppLayout() {
  const user = useSelector((state: RootState) => state.auth.user);
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const [logout, { isLoading, isError }] = useLogoutMutation();

  // מנתק את המשתמש, מנקה את המידע השמור ומעביר לעמוד ההתחברות
  const handleLogout = async () => {
    try {
      await logout().unwrap();
      dispatch(baseApi.util.resetApiState());
      navigate('/login', { replace: true });
    } catch {
      // The error is displayed below.
    }
  };

  return (
    <Box sx={{ minHeight: '100vh' }}>
      <AppBar position="static">
        <Toolbar sx={{ gap: 2 }}>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            SiMotion
          </Typography>

          <Button color="inherit" component={NavLink} to="/" end>
            Home
          </Button>

          <Button color="inherit" component={NavLink} to="/scenarios">
            Scenarios
          </Button>

          {user?.systemRole === SystemRole.ADMIN && (
            <Button color="inherit" component={NavLink} to="/admin">
              Administration
            </Button>
          )}

          <Typography variant="body2">
            {user?.firstName} {user?.lastName}
          </Typography>

          <Button color="inherit" onClick={handleLogout} disabled={isLoading}>
            {isLoading ? 'Signing out...' : 'Sign out'}
          </Button>
        </Toolbar>
      </AppBar>

      {isError && <Alert severity="error">Logout failed. Please try again.</Alert>}

      <Box component="main">
        <Outlet />
      </Box>
    </Box>
  );
}
