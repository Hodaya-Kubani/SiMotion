// העמוד שמוצג כשמגיעים לכתובת שלא קיימת, עם כפתור חזרה לעמוד הבית
import { Box, Button, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import AuthBackdrop from '../graphics/AuthBackdrop';
import NotFoundArt from '../graphics/NotFoundArt';

export default function NotFoundPage() {
  return (
    <Box
      component="main"
      sx={{
        position: 'relative',
        display: 'grid',
        placeItems: 'center',
        minHeight: '100dvh',
        px: { xs: 4, sm: 10 },
        py: 8,
        overflow: 'hidden',
      }}
    >
      <AuthBackdrop />

      <Box sx={{ position: 'relative', width: '100%', maxWidth: 720, textAlign: 'center' }}>
        <NotFoundArt />

        {/* המספר 404 עצמו מופיע באיור */}
        <Typography component="h1" sx={{ mt: 4, fontSize: 26, fontWeight: 600, lineHeight: 1.25 }}>
          Page Not Found
        </Typography>

        <Typography color="textSecondary" sx={{ mt: 1, mb: 3 }}>
          The requested page does not exist.
        </Typography>

        <Button
          component={Link}
          to="/"
          variant="contained"
          sx={{
            minHeight: 50,
            px: 5,
            borderRadius: 0,
            fontSize: 15,
            '@media (hover: hover)': {
              '&:hover': { bgcolor: 'primary.main', filter: 'brightness(1.1)' },
            },
            '&.Mui-focusVisible': {
              outline: '2px solid',
              outlineColor: 'primary.main',
              outlineOffset: '3px',
            },
          }}
        >
          Back to Home
        </Button>
      </Box>
    </Box>
  );
}
