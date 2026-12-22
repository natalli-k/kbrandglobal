const ink = "#121B4B";

/** 채널 그림(파란 캐릭터 세트)과 같은 결로 직접 그린 그림들입니다. 실제 제품 라벨은 그리지 않습니다. */
function Face({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={ink} strokeWidth={5} strokeLinecap="round">
      <ellipse cx={-17} cy={0} rx={3} ry={6} fill={ink} />
      <ellipse cx={17} cy={0} rx={3} ry={6} fill={ink} />
      <path d="M-13 15q13 13 26 0" />
    </g>
  );
}

export function KMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="50" fill="#2246E5" />
      <path d="M23 24l18-3 2 21 17-23 21-2-22 29 24 27-22 3-15-19 1 20-18 1z" fill="#FFF9EA" />
      <path d="M77 43l3 7 8 0-6 5 3 8-8-4-7 5 2-8-6-5 8-1z" fill="#FFDF3D" />
    </svg>
  );
}

export function Bag() {
  return (
    <svg viewBox="0 0 300 320" aria-hidden="true">
      <g stroke={ink} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round">
        <path d="M66 52l62-18 20 92-66 14z" fill="#1F6B4F" />
        <path d="M84 72l6-2M104 88l6-2M92 104l6-2M118 60l6-2" stroke="#FFF9EA" />
        <path d="M176 40h34l8 92h-50z" fill="#FFB3D1" />
        <path d="M181 18h24v22h-24z" fill="#FFF9EA" />
        <path d="M40 122l220-10 14 178-246 14z" fill="#FFDF3D" />
        <path d="M100 160c-6-92 92-96 96-6" fill="none" stroke={ink} strokeWidth={18} />
        <path d="M100 160c-6-92 92-96 96-6" fill="none" stroke="#FFF9EA" strokeWidth={8} />
      </g>
      <Face x={150} y={212} s={1.7} />
    </svg>
  );
}

export function Gim() {
  return (
    <svg viewBox="0 0 160 180" aria-hidden="true">
      <path d="M22 26l108-14 14 138-112 16z" fill="#1F6B4F" stroke={ink} strokeWidth={6} strokeLinejoin="round" />
      <path d="M44 48l8-3M72 38l8 3M106 40l7-4M48 132l8 3M88 142l8-4M118 122l6 4M116 70l7-3" stroke="#FFF9EA" strokeWidth={5} strokeLinecap="round" />
      <g style={{ filter: "invert(1) brightness(2)" }}><Face x={82} y={86} s={1.1} /></g>
    </svg>
  );
}

export function Dropper() {
  return (
    <svg viewBox="0 0 130 210" aria-hidden="true">
      <g stroke={ink} strokeWidth={6} strokeLinejoin="round">
        <path d="M54 10q11-8 22 0l4 40H50z" fill="#FFB3D1" />
        <path d="M40 50h50v22H40z" fill="#FFB3D1" />
        <path d="M22 98q0-26 26-26h34q26 0 26 26v88q0 16-16 16H38q-16 0-16-16z" fill="#FFF9EA" />
      </g>
      <Face x={65} y={130} s={1.1} />
    </svg>
  );
}

export function Cup() {
  return (
    <svg viewBox="0 0 190 190" aria-hidden="true">
      <g stroke={ink} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round">
        <path d="M126 92q46-8 42 26t-50 30" fill="none" stroke={ink} strokeWidth={20} />
        <path d="M126 92q46-8 42 26t-50 30" fill="none" stroke="#FFF9EA" strokeWidth={9} />
        <path d="M22 68h112l-10 94q-2 14-16 14H48q-14 0-16-14z" fill="#FFF9EA" />
        <path d="M22 68h112l-2 18H24z" fill="#B8622E" />
        <path d="M52 48q-10-14 0-24M80 48q-10-14 0-24M108 48q-10-14 0-24" fill="none" stroke="#FF5340" />
      </g>
      <Face x={78} y={118} s={1.1} />
    </svg>
  );
}

export function Mask() {
  return (
    <svg viewBox="0 0 190 190" aria-hidden="true">
      <g stroke={ink} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round">
        <path d="M30 78q0-62 62-62t62 62q0 40-20 66-18 24-42 24t-42-24q-20-26-20-66z" fill="#FFF9EA" />
        <ellipse cx="68" cy="78" rx="15" ry="9" fill="#D6C9FF" />
        <ellipse cx="116" cy="78" rx="15" ry="9" fill="#D6C9FF" />
        <path d="M74 128q18 14 36 0-18-9-36 0z" fill="#FFB3D1" />
        <path d="M92 88l-6 18h10" fill="none" />
      </g>
    </svg>
  );
}

export const cardArt = { mint: Dropper, yellow: Gim, lilac: Mask, cream: Cup, pink: Bag } as const;
