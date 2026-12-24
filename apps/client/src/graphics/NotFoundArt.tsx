// האיור של עמוד 404: האפס הוא כוונת שמחפשת, והמסלול שיוצא ממנה מסתיים בנקודה שלא קיימת
import { Box } from '@mui/material';
import { keyframes } from '@mui/material/styles';

const spin = keyframes`
  to { transform: rotate(360deg); }
`;
const flow = keyframes`
  to { stroke-dashoffset: -32; }
`;

// מי שביקש במחשב שלו פחות תנועה רואה את האיור בלי אנימציה
const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)';

const FOUR = 'M104 24L16 184H156M116 116V256';

export default function NotFoundArt() {
  return (
    <Box
      component="svg"
      viewBox="0 0 800 320"
      role="img"
      aria-label="404"
      sx={{ display: 'block', width: '100%', maxHeight: '46dvh' }}
    >
      <g fill="none" stroke="#F2F4F3" strokeWidth="34">
        <path d={FOUR} transform="translate(92 20)" />
        <path d={FOUR} transform="translate(544 20)" />
      </g>

      {/* הכוונת שמחליפה את האפס */}
      <g fill="none" stroke="#C2B280">
        <circle cx="400" cy="160" r="112" strokeWidth="6" />
        <path d="M400 20V128M400 192V300M260 160H368M432 160H540" strokeWidth="3" />
      </g>
      <Box
        component="circle"
        cx="400"
        cy="160"
        r="72"
        sx={{
          fill: 'none',
          stroke: '#00E5FF',
          strokeWidth: 4,
          strokeDasharray: '75.4 37.7',
          transformOrigin: '400px 160px',
          animation: `${spin} 16s linear infinite`,
          [REDUCED_MOTION]: { animation: 'none' },
        }}
      />

      {/* המסלול שהגיע ליעד, והמשך המסלול שאבד */}
      <path
        d="M30 270C130 290 150 60 250 70S340 160 400 160"
        fill="none"
        stroke="#C2B280"
        strokeWidth="3"
      />
      <Box
        component="path"
        d="M400 160C500 160 500 290 600 284S690 70 758 58"
        sx={{
          fill: 'none',
          stroke: '#00E5FF',
          strokeWidth: 3,
          strokeDasharray: '8 8',
          animation: `${flow} 1.4s linear infinite`,
          [REDUCED_MOTION]: { animation: 'none' },
        }}
      />

      <circle cx="400" cy="160" r="10" fill="#00E5FF" />
      <circle cx="30" cy="270" r="8" fill="#1A2421" stroke="#00E5FF" strokeWidth="3" />
      <path d="M760 44L784 68M784 44L760 68" fill="none" stroke="#C2B280" strokeWidth="4" />
    </Box>
  );
}
