// מסגרת משותפת לעמודים שלפני הכניסה למערכת: כרטיס במרכז המסך, ומאחוריו איור של מפה
import type { ReactNode } from 'react';
import { Box, Paper, Stack, Typography } from '@mui/material';
import Logo from '../common/Logo';
import RouteMap from '../common/RouteMap';

interface AuthCardProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export default function AuthCard({ title, subtitle, children }: AuthCardProps) {
  return (
    <Box
      sx={{
        position: 'relative',
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        overflow: 'hidden',
        px: 2,
        py: 4,
        // הילה ירוקה־כחולה למעלה והילה בגוון זית למטה
        background: `
          radial-gradient(circle at 8% 0%, rgba(0, 229, 255, 0.12), transparent 45%),
          radial-gradient(circle at 100% 100%, rgba(194, 178, 128, 0.2), transparent 40%),
          #111718
        `,
      }}
    >
      <RouteMap />

      <Paper
        component="main"
        variant="outlined"
        sx={{
          position: 'relative',
          width: '100%',
          maxWidth: 420,
          p: { xs: 3, sm: 4 },
          borderRadius: 2,
          bgcolor: 'rgba(37, 42, 45, 0.95)',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.45)',
        }}
      >
        <Stack spacing={3}>
          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <Logo height={36} />
          </Box>

          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h5" component="h1">
              {title}
            </Typography>

            {subtitle && (
              <Typography variant="body2" color="textSecondary" sx={{ mt: 0.5 }}>
                {subtitle}
              </Typography>
            )}
          </Box>

          {children}
        </Stack>
      </Paper>
    </Box>
  );
}
