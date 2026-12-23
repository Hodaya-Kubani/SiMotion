// איור רקע של מפה עם מסלולים וישויות שנעות עליהם, לקישוט בלבד
import { Box } from '@mui/material';
import { keyframes } from '@mui/material/styles';

const travel = keyframes`
  from { offset-distance: 0%; }
  to { offset-distance: 100%; }
`;

// המסלולים על המפה, ומשך הזמן שלוקח לעבור כל אחד
const routes = [
  { path: 'M-20 610 C140 560 150 400 300 390 S470 250 640 190', duration: 26, main: true },
  { path: 'M90 -20 C130 130 60 220 180 300 S420 480 400 820', duration: 38, main: false },
];

const waypoints = [
  [300, 390],
  [180, 300],
  [470, 289],
];

export default function RouteMap() {
  return (
    <Box
      component="svg"
      viewBox="0 0 600 800"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
    >
      <defs>
        <pattern id="map-grid" width="50" height="50" patternUnits="userSpaceOnUse">
          <path d="M50 0H0V50" fill="none" stroke="#1B2A3D" strokeWidth="1" />
        </pattern>
      </defs>

      <rect width="600" height="800" fill="url(#map-grid)" />

      {/* קווי גובה */}
      <g fill="none" stroke="#22364D" strokeWidth="1.5">
        <path d="M390 520c70-40 150-10 160 60s-50 130-120 120-130-50-120-100 40-60 80-80Z" />
        <path d="M405 548c50-28 108-8 115 42s-36 92-86 86-92-36-86-72 29-41 57-56Z" />
        <path d="M420 576c30-16 66-4 70 26s-22 56-52 52-56-22-52-44 16-25 34-34Z" />
        <path d="M330 60c60-30 130-20 150 30s-20 90-80 90-110-20-115-55 15-50 45-65Z" />
        <path d="M348 82c38-18 84-12 96 20s-14 56-52 56-70-12-73-34 10-32 29-42Z" />
      </g>

      {routes.map(({ path, duration, main }) => (
        <Box
          component="g"
          key={path}
          sx={{ color: main ? 'primary.main' : 'secondary.main' }}
        >
          <path
            d={path}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray={main ? undefined : '3 8'}
            strokeLinecap="round"
            opacity="0.6"
          />
          <Box
            component="circle"
            r={7}
            sx={{
              fill: 'currentColor',
              stroke: '#0B1420',
              strokeWidth: 3,
              offsetPath: `path("${path}")`,
              offsetDistance: '62%',
              // מי שביקש במחשב שלו פחות תנועה רואה את האיור בלי אנימציה
              '@media (prefers-reduced-motion: no-preference)': {
                animation: `${travel} ${duration}s linear infinite`,
              },
            }}
          />
        </Box>
      ))}

      {waypoints.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="5" fill="#0B1420" stroke="#9AABBF" strokeWidth="2" />
      ))}
    </Box>
  );
}
