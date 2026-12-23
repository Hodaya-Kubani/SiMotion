// מסגרת משותפת לעמודים שלפני הכניסה למערכת: איור מפה בצד אחד והתוכן בצד השני
// במסכים צרים מוצג רק התוכן
import type { ReactNode } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import Logo from '../common/Logo';
import RouteMap from '../common/RouteMap';

interface AuthCardProps {
  title: string;
  children: ReactNode;
}

export default function AuthCard({ title, children }: AuthCardProps) {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
      }}
    >
      <Box
        sx={{
          display: { xs: 'none', md: 'block' },
          position: 'sticky',
          top: 0,
          height: '100vh',
          overflow: 'hidden',
          borderRight: 1,
          borderColor: 'divider',
        }}
      >
        <RouteMap />

        <Typography
          variant="h4"
          component="p"
          sx={{ position: 'absolute', left: 40, bottom: 40, maxWidth: 360 }}
        >
          Build a scenario. Watch it move.
        </Typography>
      </Box>

      <Box
        component="main"
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          px: { xs: 2, sm: 4 },
          py: 5,
          bgcolor: 'background.paper',
        }}
      >
        <Stack spacing={3} sx={{ width: '100%', maxWidth: 400 }}>
          <Logo />

          <Typography variant="h5" component="h1">
            {title}
          </Typography>

          {children}
        </Stack>
      </Box>
    </Box>
  );
}
