// מסגרת משותפת לעמודים שלפני הכניסה למערכת: כרטיס זכוכית במרכז המסך, ומאחוריו רקע מונפש
import type { ReactNode } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { keyframes } from '@mui/material/styles';
import { AUTH_BACKGROUND } from '../../graphics/authBackground';
import Logo from '../../graphics/Logo';
import RouteMap from '../../graphics/RouteMap';

interface AuthCardProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

const rise = keyframes`
  from { opacity: 0; transform: translateY(28px) scale(0.97); }
  to { opacity: 1; transform: none; }
`;
const shine = keyframes`
  0%, 55% { transform: translateX(-120%); }
  85%, 100% { transform: translateX(420%); }
`;

const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)';

// הכפתור הראשי בכרטיס: מעבר צבע, זוהר, ופס אור שחולף מאחורי הטקסט
const primaryButtonStyles = {
  position: 'relative',
  isolation: 'isolate',
  overflow: 'hidden',
  minHeight: 50,
  borderRadius: '10px',
  fontSize: 15,
  '&:not(.Mui-disabled)': {
    color: '#03222A',
    background: 'linear-gradient(90deg, #00E5FF, #5CF2E0)',
    boxShadow: '0 8px 30px rgba(0, 229, 255, 0.35)',
  },
  transition: 'filter 150ms ease-out, transform 150ms ease-out',
  // רק במכשירים עם עכבר, כדי שההבהרה לא תיתקע אחרי נגיעה במסך
  '@media (hover: hover)': {
    '&:hover': { filter: 'brightness(1.1)' },
  },
  '&:active': { transform: 'scale(0.98)' },
  [REDUCED_MOTION]: {
    transition: 'none',
    '&:active': { transform: 'none' },
  },
  '&.Mui-focusVisible': { outline: '2px solid #FFFFFF', outlineOffset: '3px' },
  '&:not(.Mui-disabled)::before': {
    content: '""',
    position: 'absolute',
    zIndex: -1,
    top: 0,
    bottom: 0,
    left: 0,
    width: '25%',
    transform: 'translateX(-120%)',
    background:
      'linear-gradient(100deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.7), rgba(255, 255, 255, 0))',
    animation: `${shine} 4s ease-in-out infinite`,
    [REDUCED_MOTION]: { animation: 'none' },
  },
};

export default function AuthCard({ title, subtitle, children }: AuthCardProps) {
  return (
    <Box
      sx={{
        position: 'relative',
        minHeight: '100dvh',
        display: 'grid',
        placeItems: 'center',
        overflow: 'hidden',
        px: 2.5,
        py: 7,
        color: '#EEF8FA',
        background: AUTH_BACKGROUND,
      }}
    >
      <RouteMap />

      {/* השכבה החיצונית היא המסגרת הדקה בגוון תכלת־זהב */}
      <Box
        component="main"
        sx={{
          position: 'relative',
          width: '100%',
          maxWidth: 430,
          p: '1px',
          borderRadius: '20px',
          background:
            'linear-gradient(150deg, rgba(0, 229, 255, 0.9), rgba(0, 229, 255, 0.12) 35%, rgba(0, 229, 255, 0.08) 65%, rgba(255, 196, 107, 0.6))',
          boxShadow: '0 0 80px rgba(0, 229, 255, 0.18), 0 40px 80px rgba(0, 0, 0, 0.55)',
          animation: `${rise} 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) both`,
          [REDUCED_MOTION]: { animation: 'none' },
        }}
      >
        <Stack
          spacing={2.5}
          sx={{
            p: { xs: 3, sm: 5 },
            borderRadius: '19px',
            // כמעט אטום ובלי טשטוש: הרקע זז כל הזמן, וטשטוש היה מחושב מחדש בכל פריים
            bgcolor: 'rgba(9, 22, 28, 0.94)',
            '& .MuiButton-contained': primaryButtonStyles,
            '& .MuiLink-root': {
              color: '#6FE9F8',
              textDecoration: 'none',
              '&:hover': { color: '#B8F6FD', textDecoration: 'underline' },
              '&:focus-visible': {
                outline: '2px solid #FFFFFF',
                outlineOffset: '3px',
                borderRadius: '2px',
              },
            },
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <Logo height={45} />
          </Box>

          <Box sx={{ textAlign: 'center', pb: 1 }}>
            <Typography component="h1" sx={{ fontSize: 20, fontWeight: 500, color: '#C9E3E8' }}>
              {title}
            </Typography>

            {subtitle && (
              <Typography variant="body2" sx={{ mt: 0.5, color: '#9DB6BD' }}>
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
