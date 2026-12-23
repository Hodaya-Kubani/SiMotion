// איור רקע של מפה: רשת, קווי גובה, מכ"ם ומסלולים שנעים עליהם כלים. לקישוט בלבד
import { Box } from '@mui/material';
import { keyframes } from '@mui/material/styles';

const travel = keyframes`
  from { offset-distance: 0%; }
  to { offset-distance: 100%; }
`;

const ARROW = 'M12 0L-8 8L-4 0L-8 -8Z';
const PLANE =
  'M20 0C20-2 17-3 14-3H6L-4-16H-8L-3-3H-11L-15-7H-18L-16 0L-18 7H-15L-11 3H-3L-8 16H-4L6 3H14C17 3 20 2 20 0Z';

// המסלולים על המפה, הכלי שנע על כל אחד ומשך הזמן שלוקח לו לעבור אותו
const routes = [
  {
    path: 'M-20 700C220 620 250 400 420 380S720 330 900 200S1080 60 1100-20',
    color: '#00E5FF',
    shape: ARROW,
    duration: 40,
    dashed: false,
  },
  {
    path: 'M120-20C140 240 330 290 420 460S520 680 540 820',
    color: '#C2B280',
    shape: ARROW,
    duration: 46,
    dashed: true,
  },
  {
    path: 'M900 690C1120 690 1180 520 1260 400S1420 270 1540 260',
    color: '#8FB3B5',
    shape: PLANE,
    duration: 34,
    dashed: true,
  },
];

// קבוצות של קווי גובה: מיקום, גודל וסיבוב
const HILL = 'M-150-20C-140-110-40-130 40-105S165-60 150 20S70 120-20 115S-160 70-150-20Z';
const hills = [
  { x: 20, y: 330, size: 1, rotate: 20 },
  { x: 1330, y: 130, size: 1.25, rotate: -15 },
  { x: 1370, y: 700, size: 1.2, rotate: 35 },
  { x: 560, y: 720, size: 1.1, rotate: 0 },
  { x: 600, y: 0, size: 0.8, rotate: 80 },
];
const rings = [1, 0.76, 0.54, 0.32];

export default function RouteMap() {
  return (
    <Box
      component="svg"
      viewBox="0 0 1500 800"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
    >
      <defs>
        <pattern id="map-grid" width="63" height="63" patternUnits="userSpaceOnUse">
          <path d="M63 0H0V63" fill="none" stroke="#223231" strokeWidth="1" />
        </pattern>
      </defs>

      <rect width="1500" height="800" fill="url(#map-grid)" />

      {hills.map(({ x, y, size, rotate }) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${rotate})`}>
          {rings.map((ring) => (
            <path
              key={ring}
              d={HILL}
              transform={`translate(${(1 - ring) * 24} 0) scale(${size * ring})`}
              fill="none"
              stroke="#3A4B49"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </g>
      ))}

      {/* מכ"ם */}
      <g transform="translate(1085 440)" fill="none" stroke="#4C8589" strokeWidth="1.5">
        <circle r="85" fill="#00E5FF" fillOpacity="0.06" />
        <circle r="56" />
        <circle r="28" />
        <path d="M-96 0H96M0-96V96" />
        <circle r="4" fill="#00E5FF" stroke="none" />
      </g>

      {/* נקודת ציון */}
      <g transform="translate(260 610)" fill="none" stroke="#C2B280" strokeWidth="2">
        <circle r="15" />
        <path d="M0-23V-9M0 23V9M-23 0H-9M23 0H9" />
        <circle r="3.5" fill="#C2B280" stroke="none" />
      </g>

      {routes.map(({ path, color, shape, duration, dashed }) => (
        <g key={path}>
          <path
            d={path}
            fill="none"
            stroke={color}
            strokeWidth="2"
            strokeDasharray={dashed ? '7 8' : undefined}
            opacity="0.65"
          />
          <Box
            component="path"
            d={shape}
            sx={{
              fill: color,
              offsetPath: `path("${path}")`,
              offsetDistance: '30%',
              // מי שביקש במחשב שלו פחות תנועה רואה את האיור בלי אנימציה
              '@media (prefers-reduced-motion: no-preference)': {
                animation: `${travel} ${duration}s linear infinite`,
                // מתחיל באמצע הדרך, כדי שהכלים ייראו מיד
                animationDelay: `-${duration * 0.3}s`,
              },
            }}
          />
        </g>
      ))}
    </Box>
  );
}
