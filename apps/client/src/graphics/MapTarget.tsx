// נקודת ציון על המפה: כוונת קטנה בצבע חול ותכלת. מיועדת לשימוש בתוך svg
interface MapTargetProps {
  x: number;
  y: number;
}

export default function MapTarget({ x, y }: MapTargetProps) {
  return (
    <g transform={`translate(${x} ${y})`} fill="none" stroke="#C2B280" strokeWidth="2">
      <circle r="24" />
      <circle r="13" stroke="#00E5FF" />
      <path d="M0-33V-6M0 6V33M-33 0H-6M6 0H33" />
      <circle r="4" fill="#00E5FF" stroke="none" />
    </g>
  );
}
