import {
  AppBar,
  Box,
  Button,
  Toolbar,
  Typography,
} from '@mui/material';
import { NavLink, Outlet } from 'react-router-dom';

export default function AppLayout() {
  return (
    <Box sx={{ minHeight: '100vh' }}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            SiMotion
          </Typography>

          <Button color="inherit" component={NavLink} to="/" end>
            Home
          </Button>

          <Button color="inherit" component={NavLink} to="/scenarios">
            Scenarios
          </Button>
        </Toolbar>
      </AppBar>

      <Box component="main">
        <Outlet />
      </Box>
    </Box>
  );
}