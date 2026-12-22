// מסגרת משותפת לעמודים שלפני הכניסה למערכת: כרטיס במרכז המסך עם שם המערכת וכותרת
import type { ReactNode } from 'react';
import { Box, Container, Paper, Stack, Typography } from '@mui/material';

interface AuthCardProps {
  title: string;
  children: ReactNode;
}

export default function AuthCard({ title, children }: AuthCardProps) {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        backgroundColor: 'background.default',
        py: 4,
      }}
    >
      <Container maxWidth="xs">
        <Paper elevation={3} sx={{ p: 4 }}>
          <Stack spacing={3}>
            <Typography variant="h4" align="center">
              SiMotion
            </Typography>

            <Typography variant="h6" component="h1" align="center">
              {title}
            </Typography>

            {children}
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
}
