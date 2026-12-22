// עמוד הבית: מציג את שם המערכת והודעת ברוכים הבאים
import { Box, Typography } from '@mui/material';

export default function HomePage() {
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1">
        SiMotion
      </Typography>

      <Typography sx={{ mt: 2 }}>
        Welcome to SiMotion
      </Typography>
    </Box>
  );
}