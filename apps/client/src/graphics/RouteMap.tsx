// רקע מונפש לעמודים שלפני הכניסה: רשת, מכ"ם מסתובב ומסלולים שנעים עליהם חצים. לקישוט בלבד
import { Box } from '@mui/material';
import { keyframes } from '@mui/material/styles';

const spin = keyframes`
  to { transform: rotate(360deg); }
`;
const ping = keyframes`
  from { transform: scale(0.4); opacity: 1; }
  to { transform: scale(2.4); opacity: 0; }
`;
const draw = keyframes`
  from { stroke-dashoffset: 1; }
  to { stroke-dashoffset: 0; }
`;
const flow = keyframes`
  to { stroke-dashoffset: -30; }
`;
const fly = keyframes`
  from { offset-distance: 0%; }
  to { offset-distance: 100%; }
`;

// מי שביקש במחשב שלו פחות תנועה רואה את הרקע בלי אנימציה
const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)';

const ARROW = 'M14 0L-9 -9L-4 0L-9 9Z';
const SMALL_ARROW = 'M10 0L-7 -7L-3 0L-7 7Z';

// המסלולים, החץ שנע על כל אחד, משך התנועה בשניות והמיקום שלו כשאין אנימציה
const routes = [
  {
    path: 'M-40 780 C 200 720, 240 520, 420 460 S 640 180, 900 150 S 1280 200, 1480 40',
    lineColor: '#00E5FF',
    lineOpacity: 0.85,
    dashed: false,
    arrow: ARROW,
    arrowColor: '#00E5FF',
    haloRadius: 18,
    duration: 11,
    restingDistance: '30%',
  },
  {
    path: 'M1480 700 C 1240 640, 1200 420, 1080 330 S 880 120, 640 90 S 240 120, -40 260',
    lineColor: '#FFC46B',
    lineOpacity: 0.55,
    dashed: false,
    arrow: ARROW,
    arrowColor: '#FFC46B',
    haloRadius: 18,
    duration: 16,
    restingDistance: '25%',
  },
  {
    path: 'M-40 560 C 200 600, 340 780, 640 810 S 1180 720, 1480 420',
    lineColor: '#9FD8E0',
    lineOpacity: 0.45,
    dashed: true,
    arrow: SMALL_ARROW,
    arrowColor: '#DDF6FA',
    haloRadius: 12,
    duration: 21,
    restingDistance: '72%',
  },
];

// טבעות המכ"ם
const rings = [
  { radius: 260, opacity: 0.3 },
  { radius: 360, opacity: 0.2 },
  { radius: 460, opacity: 0.14 },
  { radius: 560, opacity: 0.09 },
];

// נקודות מהבהבות, וההשהיה של כל אחת בשניות
const beacons = [
  { x: 300, y: 300, delay: 0 },
  { x: 1170, y: 560, delay: 1.4 },
  { x: 1010, y: 800, delay: 2.2 },
];

export default function RouteMap() {
  return (
    <Box
      aria-hidden="true"
      sx={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}
    >
      {/* האלומה המסתובבת של המכ"ם */}
      <Box
        sx={{
          position: 'absolute',
          left: 'calc(50% - 560px)',
          top: 'calc(50% - 560px)',
          width: 1120,
          height: 1120,
          borderRadius: '50%',
          background:
            'conic-gradient(from 0deg, rgba(0, 229, 255, 0) 0deg, rgba(0, 229, 255, 0) 290deg, rgba(0, 229, 255, 0.24) 359deg, rgba(0, 229, 255, 0) 360deg)',
          animation: `${spin} 7s linear infinite`,
          [REDUCED_MOTION]: { animation: 'none' },
        }}
      />

      <Box
        component="svg"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      >
        <defs>
          <pattern id="map-grid" width="60" height="60" patternUnits="userSpaceOnUse">
            <path d="M60 0H0V60" fill="none" stroke="#7FDCEA" strokeOpacity="0.06" />
          </pattern>
        </defs>

        <rect width="1440" height="900" fill="url(#map-grid)" />

        <g fill="none" stroke="#5FD9EA">
          {rings.map(({ radius, opacity }) => (
            <circle key={radius} cx="720" cy="450" r={radius} strokeOpacity={opacity} />
          ))}
          <circle
            cx="720"
            cy="450"
            r="410"
            strokeOpacity="0.45"
            strokeWidth="8"
            strokeDasharray="1 17"
          />
          <path d="M720 -110V1010M160 450H1280" strokeOpacity="0.12" />
        </g>

        {routes.map(({ path, lineColor, lineOpacity, dashed }) => (
          <Box
            key={path}
            component="path"
            d={path}
            pathLength={dashed ? undefined : 1}
            sx={{
              fill: 'none',
              stroke: lineColor,
              strokeOpacity: lineOpacity,
              strokeWidth: 2,
              strokeDasharray: dashed ? '6 9' : '1',
              animation: dashed ? `${flow} 2s linear infinite` : `${draw} 2.4s ease-out both`,
              [REDUCED_MOTION]: { animation: 'none' },
            }}
          />
        ))}

        {routes.map(({ path, arrow, arrowColor, haloRadius, duration, restingDistance }) => (
          <Box
            key={path}
            component="g"
            sx={{
              fill: arrowColor,
              offsetPath: `path("${path}")`,
              offsetDistance: restingDistance,
              animation: `${fly} ${duration}s linear infinite`,
              [REDUCED_MOTION]: { animation: 'none' },
            }}
          >
            <circle r={haloRadius} fillOpacity="0.18" />
            <path d={arrow} />
          </Box>
        ))}

        {beacons.map(({ x, y, delay }) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r="4" fill="#00E5FF" />
            <Box
              component="circle"
              cx={x}
              cy={y}
              r="14"
              sx={{
                fill: 'none',
                stroke: '#00E5FF',
                transformBox: 'fill-box',
                transformOrigin: 'center',
                animation: `${ping} 3s ease-out ${delay}s infinite`,
                [REDUCED_MOTION]: { animation: 'none' },
              }}
            />
          </g>
        ))}

        {/* סימוני הפינות */}
        <path
          d="M32 80V32H80M1360 32H1408V80M1408 820V868H1360M80 868H32V820"
          fill="none"
          stroke="#00E5FF"
          strokeOpacity="0.55"
          strokeWidth="2"
        />
      </Box>
    </Box>
  );
}
