import type { ReactNode } from "react";

/** Small vector silhouettes for browsing the corresponding sculpted 3D parts. */
export default function StylePreview({ value }: { value: string }) {
  let drawing: ReactNode;
  if (value.startsWith("eye_")) {
    const n = Number(value.slice(-2));
    drawing = <>{[20, 44].map((x) => <g key={x} transform={`translate(${x} 22) rotate(${n === 8 ? (x === 20 ? 12 : -12) : 0})`}>
      {n === 6 ? <path d="M-8 2 Q0 -9 8 2" /> : <>
        {n !== 3 && <ellipse rx={n === 4 ? 10 : 8} ry={n === 2 || n === 5 ? 5 : 10} fill="#fffaf1" stroke="none" />}
        <ellipse rx="3.5" ry={n === 2 || n === 5 ? 4 : 6} fill="currentColor" stroke="none" />
        {n === 7 && <><circle cx="-1" cy="-3" r="1.4" fill="white" stroke="none" /><circle cx="2" cy="3" r=".9" fill="white" stroke="none" /></>}
        {n === 5 && <path d="M-8 -2 L8 -2" />}
      </>}
      <path d="M-7 -13 Q0 -16 7 -13" strokeWidth="1.7" />
    </g>)}</>;
  } else if (value.startsWith("mouth_")) {
    const n = Number(value.slice(-2));
    drawing = n === 7 ? <path d="M20 25 Q34 30 45 17" /> : n === 8 ? <><path d="M23 24 Q32 29 41 24" stroke="#c88988" strokeWidth="5" /><path d="M21 23 Q32 28 43 23" strokeWidth="1.4" /></> : n === 4 ? <ellipse cx="32" cy="22" rx="5" ry="8" /> : n === 5 ? <path d="M17 18 Q32 13 47 18 Q45 35 32 32 Q19 35 17 18Z" fill="#fffaf1" /> : n === 6 ? <path d="M21 23 Q27 14 32 20 Q37 14 43 23 Q32 34 21 23Z" fill="#c88988" /> : n === 2 ? <path d="M20 18 Q32 13 44 18 Q43 33 32 34 Q21 33 20 18Z" fill="#ae7773" /> : <path d={n === 3 ? "M21 24 Q32 25 43 24" : "M19 19 Q32 34 45 19"} />;
  } else if (value.startsWith("nose_")) {
    const n = Number(value.slice(-2));
    drawing = <path d={[
      "M32 11 L27 28 Q32 33 38 28", "M28 16 Q19 30 32 31 Q46 30 36 16", "M29 21 Q25 28 35 28",
      "M32 9 L29 25 Q41 28 36 33", "M25 18 Q15 32 26 31 Q32 35 38 31 Q49 32 39 18", "M25 25 Q32 11 39 25 Q32 31 25 25",
      "M32 12 Q28 22 30 29 Q33 31 36 28", "M31 9 Q29 18 34 23 Q42 31 31 33",
    ][n - 1]} />;
  } else if (value.startsWith("top_") || value.startsWith("robe_")) {
    const robe = value.startsWith("robe_");
    drawing = <>
      <path d={robe ? "M22 9 L15 18 L20 24 L17 43 L47 43 L44 24 L49 18 L42 9 L37 8 Q32 14 27 8Z" : "M23 10 L12 17 L17 26 L22 23 L22 40 L42 40 L42 23 L47 26 L52 17 L41 10 L37 9 Q32 15 27 9Z"} fill="#d3deca" strokeWidth="1.6" />
      {value === "top_04" && <><path d="M25 10 Q32 0 39 10 M28 13 V24 M36 13 V24" /><path d="M27 28 L24 34 L40 34 L37 28Z" strokeWidth="1.2" /></>}
      {value === "top_05" && <><path d="M26 11 V5 H38 V11" fill="#d3deca" />{[27, 32, 37].map((x) => <path key={x} d={`M${x} 19 V36`} strokeWidth=".8" />)}</>}
      {value === "top_06" && <path d="M26 10 L24 18 L28 22 L25 24 L32 30 L39 24 L36 22 L40 18 L38 10 M32 30 V40" />}
      {(value === "top_02" || value === "top_03") && <path d="M26 11 L28 20 L32 16 L36 20 L38 11 M32 17 V37" />}
      {robe && <path d={value === "robe_belted" ? "M20 24 H44 M33 24 L35 35" : "M39 11 L27 35"} strokeWidth="3" />}
      {value === "robe_trim" && <path d="M19 39 H45 M24 13 L22 38 M40 13 L42 38" stroke="#b69b62" strokeWidth="1.4" />}
    </>;
  } else if (value.startsWith("hair_") || value.startsWith("socrates_")) {
    const philosopher = value.startsWith("socrates_");
    drawing = <>
      <ellipse cx="32" cy="25" rx="14" ry="16" fill="#ebcbb0" stroke="none" />
      {philosopher ? <>
        <path d="M19 14 Q10 19 18 33 M45 14 Q54 19 46 33" strokeWidth={value === "socrates_crop" ? 3 : 6} />
        {value === "socrates_tied" && <circle cx="32" cy="8" r="5" fill="currentColor" />}
        {value === "socrates_waves" && <path d="M16 18 Q12 23 17 28 Q12 33 18 37 M48 18 Q52 23 47 28 Q52 33 46 37" />}
        {(value === "socrates_draped" || value === "socrates_ripple") && <><path d="M18 14 Q32 -2 46 14" strokeWidth="4" />{value === "socrates_draped" && <path d="M17 20 L16 39 M47 20 L48 39" strokeWidth="4" />}</>}
        {(value === "socrates_swept" || value === "socrates_statue") && <path d="M20 13 Q32 0 44 13" strokeWidth="5" />}
        <path d="M23 32 Q32 47 41 32" strokeWidth="5" />
      </> : <>
        <path d={value === "hair_09" ? "M17 22 Q11 3 34 7 L46 3 L43 13 L48 21 L35 13 L23 21Z" : "M17 25 Q10 5 32 5 Q54 5 47 25 L43 15 Q33 22 26 13 L19 25Z"} fill="currentColor" stroke="none" />
        {(value === "hair_04" || value === "hair_05") && <path d={value === "hair_05" ? "M17 20 L15 42 M47 20 L49 42" : "M17 20 L17 33 M47 20 L47 33"} strokeWidth="7" />}
        {value === "hair_06" && <><circle cx="16" cy="12" r="6" fill="currentColor" /><circle cx="48" cy="12" r="6" fill="currentColor" /></>}
        {value === "hair_07" && [16, 24, 32, 40, 48].map((x) => <circle key={x} cx={x} cy={x === 16 || x === 48 ? 17 : 10} r="6" fill="currentColor" />)}
        {value === "hair_08" && <path d="M46 10 Q60 17 50 37 L46 22Z" fill="currentColor" />}
        {value === "hair_02" && <path d="M20 10 Q25 -1 38 5 L43 13Z" fill="currentColor" />}
        {value === "hair_03" && <path d="M22 16 L42 16" strokeWidth="5" />}
        {(value === "hair_10" || value === "hair_11") && <><path d="M32 7 Q28 17 19 24 M32 7 Q36 17 45 24" stroke="#d3deca" strokeWidth="1.2" />{value === "hair_11" && <path d="M17 19 Q12 27 17 33 L15 43 M47 19 Q52 27 47 33 L49 43" strokeWidth="5" />}</>}
        {value === "hair_12" && <path d="M21 12 Q30 -2 44 10" strokeWidth="5" />}
      </>}
    </>;
  } else if (["round", "square", "cat_eye", "sunglasses"].includes(value)) {
    drawing = <>
      {value === "round" ? <><circle cx="21" cy="23" r="9" /><circle cx="43" cy="23" r="9" /></> : <>
        <rect x="10" y="16" width="19" height="14" rx="4" fill={value === "sunglasses" ? "currentColor" : "none"} />
        <rect x="35" y="16" width="19" height="14" rx="4" fill={value === "sunglasses" ? "currentColor" : "none"} />
        {value === "cat_eye" && <path d="M10 24 L7 12 L23 16 M54 24 L57 12 L41 16" />}
      </>}
      <path d="M30 22 Q32 19 34 22 M7 21 L11 21 M53 21 L57 21" />
    </>;
  } else if (["stud", "hoop", "drop"].includes(value)) {
    drawing = <>{[21, 43].map((x) => <g key={x}><circle cx={x} cy="15" r="3" fill="currentColor" />{value === "hoop" && <ellipse cx={x} cy="27" rx="7" ry="9" />}{value === "drop" && <><path d={`M${x} 18 V27`} /><ellipse cx={x} cy="32" rx="4" ry="6" fill="#d5aa60" /></>}</g>)}</>;
  } else if (value === "none") drawing = <><circle cx="32" cy="23" r="11" opacity=".45" /><path d="M24 31 L40 15" opacity=".45" /></>;
  else return null;
  return <svg className="style-preview" viewBox="0 0 64 48" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{drawing}</svg>;
}
