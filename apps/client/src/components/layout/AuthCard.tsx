// מסגרת משותפת לעמודים שלפני הכניסה למערכת: כרטיס ישר־פינות על רקע של מפה
// הכרטיס במרכז המסך, או בצד ימין כשלידו לוגו גדול ואיור
import type { ReactNode } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import AuthBackdrop from '../../graphics/AuthBackdrop';
import Logo from '../../graphics/Logo';
import RegisterArt from '../../graphics/RegisterArt';

interface AuthCardProps {
  title: string;
  subtitle?: string;
  layout?: 'center' | 'split';
  children: ReactNode;
}

const OLIVE = '#4B5320';
const CARD_BORDER = '1.5px solid #8C825F';

// מסך צר, שבו הלוגו עובר אל מעל הכרטיס
const NARROW = '@media (max-width: 900px)';

const focusOutline = {
  outline: '2px solid',
  outlineColor: 'primary.main',
  outlineOffset: '3px',
};

// העיצוב של הכפתור, הקישורים וההודעות שהעמודים מציגים בתוך הכרטיס
const contentStyles = {
  '& .MuiButton-contained': {
    minHeight: 'var(--auth-button-height)',
    py: 0,
    borderRadius: 0,
    fontSize: 15,
    // רק במכשירים עם עכבר, כדי שההבהרה לא תיתקע אחרי נגיעה במסך
    '@media (hover: hover)': {
      '&:hover': { bgcolor: 'primary.main', filter: 'brightness(1.1)' },
    },
    '&.Mui-focusVisible': focusOutline,
  },
  '& .MuiLink-root': {
    color: 'secondary.main',
    textDecoration: 'none',
    '&:hover': { textDecoration: 'underline' },
    '&:focus-visible': focusOutline,
  },
  '& .MuiAlert-root': { borderRadius: 0, border: '1px solid currentColor' },
  '& > .MuiTypography-root': { textAlign: 'left' },
};

export default function AuthCard({ title, subtitle, layout = 'center', children }: AuthCardProps) {
  const isSplit = layout === 'split';

  // במסך נמוך הכול מצטמצם. בטופס המפוצל יש יותר שדות, ולכן זה קורה בו מוקדם יותר
  const compact = `@media (max-height: ${isSplit ? 800 : 720}px)`;

  return (
    <Box
      sx={{
        '--auth-field-height': '46px',
        '--auth-button-height': '50px',
        position: 'relative',
        minHeight: '100dvh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        px: 2,
        py: 4,
        bgcolor: 'background.default',
        [compact]: {
          '--auth-field-height': '36px',
          '--auth-button-height': '42px',
          py: 1.5,
        },
        ...(isSplit && {
          pr: 'clamp(32px, 7vw, 120px)',
          py: 3,
          [NARROW]: { flexDirection: 'column', gap: 2.5, px: 2.5 },
        }),
      }}
    >
      <AuthBackdrop showRoutes={!isSplit} />

      {isSplit && (
        <Box
          sx={{
            position: 'relative',
            flex: 1,
            minWidth: 0,
            alignSelf: 'stretch',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mr: 2,
            [NARROW]: { flex: 'none', alignSelf: 'center', mr: 0, '& > svg': { display: 'none' } },
          }}
        >
          <RegisterArt />

          <Box
            sx={{
              position: 'relative',
              width: 'min(400px, 56%)',
              px: 3.75,
              py: 3,
              bgcolor: 'background.default',
              border: '1.5px solid',
              borderColor: 'secondary.main',
              '& img': { width: '100%', height: 'auto' },
              [NARROW]: { width: 240, px: 2.25, py: 1.75 },
            }}
          >
            <Logo />
          </Box>
        </Box>
      )}

      <Box
        component="main"
        sx={{
          position: 'relative',
          width: '100%',
          maxWidth: isSplit ? 470 : 440,
          px: 'clamp(22px, 8vw, 40px)',
          py: 4.5,
          bgcolor: 'background.paper',
          border: CARD_BORDER,
          boxShadow: `12px 12px 0 ${OLIVE}`,
          [compact]: { py: 2 },
          ...(isSplit && {
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            minHeight: 'calc(100dvh - 48px)',
            px: 7,
            py: 2.5,
            borderLeft: `8px solid ${OLIVE}`,
            [NARROW]: { minHeight: 0, px: 'clamp(20px, 6vw, 56px)', py: 3 },
          }),
        }}
      >
        <Stack
          spacing={2.5}
          sx={{
            ...contentStyles,
            [compact]: {
              '& > :not(style) ~ :not(style)': { mt: 1.25 },
              '& form .MuiStack-root > :not(style) ~ :not(style)': { mt: 1 },
            },
          }}
        >
          {!isSplit && (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                pb: 1,
                '& img': { width: 260, maxWidth: '100%', height: 'auto' },
                [compact]: { pb: 0, '& img': { width: 200 } },
              }}
            >
              <Logo />
            </Box>
          )}

          <Box>
            <Typography
              component="h1"
              sx={{
                fontSize: 26,
                fontWeight: 600,
                lineHeight: 1.25,
                textWrap: 'balance',
                [compact]: { fontSize: 22 },
              }}
            >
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
      </Box>
    </Box>
  );
}
