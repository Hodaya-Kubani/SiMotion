// האיור המונפש שלצד טופס ההרשמה: כוונת גדולה, מסלולים ונקודה שנעה ביניהם. לקישוט בלבד
import { Box } from '@mui/material';
import { keyframes } from '@mui/material/styles';
import MapTarget from './MapTarget';

const spin = keyframes`
  to { transform: rotate(360deg); }
`;
const flow = keyframes`
  to { stroke-dashoffset: -32; }
`;
const ping = keyframes`
  0% { transform: scale(1); opacity: 0.7; }
  70%, 100% { transform: scale(2.1); opacity: 0; }
`;
const travel = keyframes`
  from { offset-distance: 0%; }
  to { offset-distance: 100%; }
`;

// מי שביקש במחשב שלו פחות תנועה רואה את האיור בלי אנימציה
const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)';

const ROUTE = 'M50 620C220 620 220 120 410 140S470 440 240 510';

// היעדים, וההשהיה של ההבהוב בכל אחד בשניות
const targets = [
  { x: 240, y: 510, delay: 0 },
  { x: 620, y: 600, delay: 1.75 },
];

export default function RegisterArt() {
  return (
    <Box
      component="svg"
      viewBox="0 0 900 700"
      aria-hidden="true"
      sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
    >
      <g fill="none" stroke="#C2B280" strokeWidth="2" opacity="0.28">
        <circle cx="450" cy="350" r="290" />
        <path d="M450 40V300M450 400V660M140 350H400M500 350H760" />
      </g>

      <Box
        component="circle"
        cx="450"
        cy="350"
        r="200"
        sx={{
          fill: 'none',
          stroke: '#00E5FF',
          strokeOpacity: 0.3,
          strokeWidth: 2,
          strokeDasharray: '4 14',
          transformOrigin: '450px 350px',
          animation: `${spin} 60s linear infinite`,
          [REDUCED_MOTION]: { animation: 'none' },
        }}
      />

      <path d={ROUTE} fill="none" stroke="#C2B280" strokeWidth="2.5" />
      <Box
        component="path"
        d="M850 80C690 90 750 590 620 600"
        sx={{
          fill: 'none',
          stroke: '#00E5FF',
          strokeWidth: 2.5,
          strokeDasharray: '8 8',
          animation: `${flow} 1.4s linear infinite`,
          [REDUCED_MOTION]: { animation: 'none' },
        }}
      />

      {targets.map(({ x, y, delay }) => (
        <g key={`${x}-${y}`}>
          <Box
            component="circle"
            cx={x}
            cy={y}
            r="24"
            sx={{
              fill: 'none',
              stroke: '#00E5FF',
              strokeWidth: 2,
              transformBox: 'fill-box',
              transformOrigin: 'center',
              animation: `${ping} 3.5s ease-out ${delay}s infinite`,
              [REDUCED_MOTION]: { display: 'none' },
            }}
          />
          <MapTarget x={x} y={y} />
        </g>
      ))}

      <g fill="#1A2421" stroke="#00E5FF" strokeWidth="3">
        <circle cx="50" cy="620" r="7" />
        <circle cx="850" cy="80" r="7" />
      </g>

      <Box
        component="circle"
        r="6"
        sx={{
          fill: '#00E5FF',
          offsetPath: `path("${ROUTE}")`,
          animation: `${travel} 7s linear infinite`,
          [REDUCED_MOTION]: { display: 'none' },
        }}
      />
    </Box>
  );
}
