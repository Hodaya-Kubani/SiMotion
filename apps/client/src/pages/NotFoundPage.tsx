// העמוד שמוצג כשמגיעים לכתובת שלא קיימת, עם כפתור חזרה לעמוד הבית
import { Box, Button, Typography } from '@mui/material';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1">
        404 - Page Not Found
      </Typography>

      <Typography sx={{ my: 2 }}>
        The requested page does not exist.
      </Typography>

      <Button component={Link} to="/" variant="contained">
        Back to Home
      </Button>
    </Box>
  );
}