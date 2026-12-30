import { MessageCircleQuestion, Search, Cpu, Check, AlertTriangle, Unplug } from 'lucide-react';

const colors = [
  ['#91c5ff', '#3379f7', '#204cbd'],
  ['#ffcd79', '#fa9325', '#bd5310'],
  ['#b69aff', '#8050fa', '#5025bd'],
  ['#68e5bf', '#10b78c', '#047969'],
  ['#ffac94', '#ee5856', '#ad2836'],
];

export function StageArt({ step, failed, skipped }: { step: number; failed: boolean; skipped: boolean }) {
  const [light, mid, deep] = colors[failed ? 4 : step];
  const id = 'tile' + step;
  const Glyph = skipped ? Unplug : failed ? AlertTriangle : [MessageCircleQuestion, Search, Cpu, Check][step];
  return (
    <svg aria-hidden="true" viewBox="0 0 180 152" className="stage-art">
      <defs>
        <linearGradient id={id} x2=".8" y2="1">
          <stop stopColor={light} />
          <stop offset="1" stopColor={mid} />
        </linearGradient>
      </defs>
      <g strokeLinejoin="round">
        {[13, 6, 0].map((dy, i) => (
          <g key={dy} transform={`translate(0 ${dy})`}>
            <path
              d="M21 99 90 65 159 99 159 104 90 139 21 104Z"
              fill={i === 1 ? mid : deep}
              opacity={i === 2 ? 0.65 : 0.32}
            />
            <path
              d="M21 99 90 65 159 99 90 134Z"
              fill={i === 1 ? mid : light}
              stroke={mid}
              strokeWidth="1.5"
            />
            {i === 2 && <path d="M21 99 90 65 159 99 90 134Z" fill="white" opacity=".68" />}
          </g>
        ))}
        <ellipse cx="91" cy="99" rx="37" ry="10" fill={deep} opacity=".21" />
        <g transform="translate(49 37) skewY(-14)">
          {step === 1 || step === 3 ? (
            <>
              {[0, 1, 2].map((i) => (
                <g key={i} transform={`translate(${i * 9 - 8} ${i * 5 - 14})`}>
                  <rect
                    width="64"
                    height="78"
                    rx="7"
                    fill={i === 2 ? 'white' : light}
                    stroke={deep}
                    strokeWidth="2"
                  />
                  <path
                    d="M12 17H34 M12 29H51 M12 40H45 M12 51H49 M12 62H30"
                    stroke={mid}
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </g>
              ))}
              <circle cx="68" cy="64" r="24" fill={deep} />
              <circle cx="68" cy="61" r="23" fill={`url(#${id})`} stroke="white" strokeWidth="2" />
              <Glyph x="53" y="46" width="30" height="30" strokeWidth="3" color="white" />
            </>
          ) : (
            <>
              {step === 2 &&
                [10, 25, 40, 55, 70].map((x) => (
                  <path
                    key={x}
                    d={`M${x} -10v90 M-10 ${x}h102`}
                    stroke={deep}
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                ))}
              <rect x="-7" y="-4" width="82" height="73" rx="14" fill={deep} />
              <rect width="82" height="73" rx="14" fill={`url(#${id})`} stroke={deep} strokeWidth="2" />
              <rect x="3" y="3" width="76" height="67" rx="11" fill="none" stroke="white" opacity=".45" />
              <Glyph x="16" y="11" width="50" height="50" color="white" />
            </>
          )}
        </g>
      </g>
    </svg>
  );
}
