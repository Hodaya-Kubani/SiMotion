// הלוגו של המערכת: סמל של מסלול בין שתי נקודות, ולידו שם המערכת
import { Box, Typography } from '@mui/material';

interface LogoProps {
  // מסתיר את שם המערכת במסכים צרים ומשאיר רק את הסמל
  compactOnMobile?: boolean;
}

export default function Logo({ compactOnMobile = false }: LogoProps) {
  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.25 }}>
      <Box
        component="svg"
        viewBox="0 0 32 32"
        aria-hidden="true"
        sx={{ width: 30, height: 30, flexShrink: 0, color: 'primary.main' }}
      >
        <path
          d="M7 25C7 15 25 19 25 9"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="7" cy="25" r="3" fill="currentColor" />
        <circle cx="25" cy="8" r="4.5" fill="none" stroke="currentColor" strokeWidth="2.5" />
      </Box>

      <Typography
        component="span"
        variant="h6"
        sx={{ color: 'text.primary', display: compactOnMobile ? { xs: 'none', sm: 'inline' } : 'inline' }}
      >
        SiMotion
      </Typography>
    </Box>
  );
}
