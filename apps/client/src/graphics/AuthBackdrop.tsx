// הרקע של העמודים שלפני הכניסה: רשת עדינה ומסגרת של מפה, ואפשר להוסיף כוונת ומסלולים. לקישוט בלבד
import { Box } from '@mui/material';
import MapTarget from './MapTarget';

interface AuthBackdropProps {
  // מציג גם כוונת גדולה במרכז ומסלולים בצדדים
  showRoutes?: boolean;
}

const fullSize = { position: 'absolute', inset: 0, width: '100%', height: '100%' } as const;

export default function AuthBackdrop({ showRoutes = false }: AuthBackdropProps) {
  return (
    <Box aria-hidden="true" sx={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      <Box
        component="svg"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        sx={fullSize}
      >
        <defs>
          <pattern id="auth-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M24 0H0V24" fill="none" stroke="#C2B280" strokeOpacity="0.06" />
          </pattern>
        </defs>

        <rect width="100%" height="100%" fill="url(#auth-grid)" />

        {showRoutes && (
          <>
            <g opacity="0.28">
              <g fill="none" stroke="#C2B280" strokeWidth="2">
                <circle cx="720" cy="450" r="300" />
                <circle cx="720" cy="450" r="165" stroke="#00E5FF" />
                <path d="M720 45V375M720 525V855M315 450H645M795 450H1125" />
              </g>
              <circle cx="720" cy="450" r="27" fill="#00E5FF" />
            </g>

            <g fill="none" strokeWidth="2.5">
              <path d="M120 700C300 700 300 200 500 230S520 520 370 560" stroke="#C2B280" />
              <path
                d="M1320 210C1150 220 1220 650 1030 660"
                stroke="#00E5FF"
                strokeDasharray="8 8"
              />
            </g>

            <MapTarget x={370} y={560} />
            <MapTarget x={1030} y={660} />

            <g fill="#1A2421" stroke="#00E5FF" strokeWidth="3">
              <circle cx="120" cy="700" r="7" />
              <circle cx="1320" cy="210" r="7" />
            </g>
          </>
        )}
      </Box>

      {/* המסגרת נמתחת לפי גודל המסך, ולכן היא באיור נפרד */}
      <Box component="svg" viewBox="0 0 1440 900" preserveAspectRatio="none" sx={fullSize}>
        <g fill="none" stroke="#C2B280" strokeOpacity="0.55" strokeWidth="1.5">
          <rect x="48" y="48" width="1344" height="804" vectorEffect="non-scaling-stroke" />
          <path
            d="M28 90H68M90 28V68M1372 90H1412M1350 28V68M28 810H68M90 832V872M1372 810H1412M1350 832V872M720 34V62M720 838V866M34 450H62M1378 450H1406"
            vectorEffect="non-scaling-stroke"
          />
        </g>
      </Box>
    </Box>
  );
}
