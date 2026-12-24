// המבנה הקבוע של האתר אחרי התחברות: סרגל עליון עם תפריט, ומתחתיו תוכן העמוד הנוכחי
import { useState } from 'react';
import {
  Alert,
  AppBar,
  Avatar,
  Box,
  Button,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  Toolbar,
  Typography,
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { SystemRole } from '@simotion/shared';
import Logo from '../../graphics/Logo';
import { useLogoutMutation } from '../../services/api/authApi';
import { baseApi } from '../../services/api/baseApi';
import type { AppDispatch, RootState } from '../../store/store';

// העיצוב של קישור בתפריט, כולל סימון העמוד הנוכחי
const navLinkSx = {
  color: 'text.secondary',
  borderRadius: 0,
  minHeight: 64,
  px: { xs: 1, sm: 2 },
  borderBottom: 2,
  borderColor: 'transparent',
  '&:hover': { color: 'text.primary' },
  '&.active': { color: 'text.primary', borderColor: 'primary.main' },
} as const;

export default function AppLayout() {
  const user = useSelector((state: RootState) => state.auth.user);
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);

  const [logout, { isLoading, isError }] = useLogoutMutation();

  const isAdmin = user?.systemRole === SystemRole.ADMIN;
  const initials = `${user?.firstName.charAt(0) ?? ''}${user?.lastName.charAt(0) ?? ''}`;

  // מנתק את המשתמש, מנקה את המידע השמור ומעביר לעמוד ההתחברות
  const handleLogout = async () => {
    setMenuAnchor(null);

    try {
      await logout().unwrap();
    } catch (error) {
      // 401 אומר שההתחברות כבר פגה, כלומר המשתמש ממילא מנותק
      const isAlreadyLoggedOut =
        error && typeof error === 'object' && 'status' in error && error.status === 401;

      // בכל תקלה אחרת המשתמש עדיין מחובר, והודעת השגיאה מוצגת למטה
      if (!isAlreadyLoggedOut) return;
    }

    dispatch(baseApi.util.resetApiState());
    navigate('/login', { replace: true });
  };

  return (
    <Box sx={{ minHeight: '100vh' }}>
      <AppBar
        position="sticky"
        color="transparent"
        elevation={0}
        sx={{ bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider' }}
      >
        <Toolbar sx={{ gap: { xs: 1, sm: 3 } }}>
          <Box
            component={Link}
            to="/"
            aria-label="SiMotion home"
            sx={{ display: 'inline-flex', textDecoration: 'none' }}
          >
            <Logo compactOnMobile />
          </Box>

          <Box component="nav" aria-label="Main" sx={{ display: 'flex', flexGrow: 1 }}>
            <Button
              component={NavLink}
              to="/"
              end
              sx={{ ...navLinkSx, display: { xs: 'none', sm: 'inline-flex' } }}
            >
              Home
            </Button>

            <Button component={NavLink} to="/scenarios" sx={navLinkSx}>
              Scenarios
            </Button>

            {isAdmin && (
              <Button component={NavLink} to="/admin" sx={navLinkSx}>
                Administration
              </Button>
            )}
          </Box>

          <IconButton
            aria-label="Account menu"
            aria-haspopup="menu"
            aria-expanded={menuAnchor !== null}
            disabled={isLoading}
            onClick={(event) => setMenuAnchor(event.currentTarget)}
            sx={{ p: 0.5 }}
          >
            <Avatar
              sx={{
                width: 36,
                height: 36,
                fontSize: 14,
                fontWeight: 600,
                bgcolor: '#4B5320',
                color: '#FFFFFF',
              }}
            >
              {initials.toUpperCase()}
            </Avatar>
          </IconButton>

          <Menu
            anchorEl={menuAnchor}
            open={menuAnchor !== null}
            onClose={() => setMenuAnchor(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          >
            <Box component="li" role="presentation" sx={{ px: 2, py: 1, minWidth: 200 }}>
              <Typography sx={{ fontWeight: 600 }}>
                {user?.firstName} {user?.lastName}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                {user?.email}
              </Typography>
            </Box>

            <Divider component="li" />

            <MenuItem onClick={handleLogout}>Sign out</MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      {isError && <Alert severity="error">Logout failed. Please try again.</Alert>}

      <Box component="main">
        <Outlet />
      </Box>
    </Box>
  );
}
