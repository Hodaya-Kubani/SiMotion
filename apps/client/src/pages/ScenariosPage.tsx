import { Box, Typography } from '@mui/material';

export default function ScenariosPage() {
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1">
        Scenarios
      </Typography>

      <Typography sx={{ mt: 2 }}>
        Scenario management
      </Typography>
    </Box>
  );
}