// הלוגו של המערכת, ובמסכים צרים אפשר להציג במקומו רק את סמל הכוונת
import { Box } from '@mui/material';
import logo from '../../assets/logo.png';

interface LogoProps {
  height?: number;
  // מציג במסכים צרים את הסמל בלבד
  compactOnMobile?: boolean;
}

export default function Logo({ height = 28, compactOnMobile = false }: LogoProps) {
  return (
    <>
      <Box
        component="img"
        src={logo}
        alt="SiMotion"
        sx={{
          height,
          width: 'auto',
          alignSelf: 'flex-start',
          display: compactOnMobile ? { xs: 'none', sm: 'block' } : 'block',
        }}
      />

      {compactOnMobile && (
        <Box
          component="svg"
          viewBox="0 0 32 32"
          aria-hidden="true"
          sx={{ width: 32, height: 32, display: { xs: 'block', sm: 'none' } }}
        >
          <g fill="none" stroke="#FFFFFF" strokeWidth="2.5">
            <circle cx="16" cy="16" r="9" />
            <path d="M16 3v7M16 22v7M3 16h7M22 16h7" />
          </g>
          <circle cx="16" cy="16" r="3.5" fill="#00E5FF" />
        </Box>
      )}
    </>
  );
}
