import { colourHex } from "../../ai/colorScience";

// Parametric front-view figure drawn from the person's own measurements, wearing the chosen garment.
// Widths are derived from circumferences (front width ~ circumference / 2.95).

const smooth = (pts) => {
  // Catmull-Rom -> cubic Bezier through the points
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
};

const GARMENTS = {
  kurta: { hem: 0.68, sleeve: 0.5, flare: 4, bottoms: true },
  shirt: { hem: 0.53, sleeve: 0.5, flare: 1, bottoms: true },
  maxi: { hem: 0.94, sleeve: 0.5, flare: 22, bottoms: false },
  waistcoat: { hem: 0.55, sleeve: 0, flare: 1, bottoms: true },
};

export function garmentKind(product) {
  const n = `${product?.name || ""}`.toLowerCase();
  if (/maxi|abaya|frock|gown/.test(n)) return "maxi";
  if (/waistcoat|jacket|hoodie/.test(n)) return "waistcoat";
  if (/shirt|t-shirt/.test(n)) return "shirt";
  return "kurta";
}

export default function AvatarPreview({ gender = "women", height = 165, chest = 90, waist = 72, hip = 96, colour = "Beige", kind = "kurta", fit = "regular" }) {
  const W = 220, Hs = 420, cx = W / 2, top = 28, H = 340;
  const s = H / height;                     // px per cm
  const fw = (c) => (c / 2.95) * s;         // front width in px
  const y = (f) => top + f * H;
  const shoulder = (gender === "men" ? 0.255 : 0.225) * height * s;
  const ease = (fit === "relaxed" ? 12 : fit === "slim" ? 2 : 6) * s;
  const g = GARMENTS[kind] || GARMENTS.kurta;
  const hex = colourHex(colour);
  const skin = "#e6ddd0", line = "#b9ad9b";

  const yS = y(0.185), yC = y(gender === "men" ? 0.27 : 0.265), yW = y(0.385), yH = y(0.52), yHem = y(g.hem);
  const side = (pts) => [...pts, ...[...pts].reverse().map(([x, yy]) => [2 * cx - x, yy])];
  const torso = side([[cx - shoulder / 2, yS], [cx - fw(chest) / 2, yC], [cx - fw(waist) / 2, yW], [cx - fw(hip) / 2, yH]]);
  const torsoD = `M${torso[0][0]},${torso[0][1]} ` + torso.slice(1).map(([x, yy]) => `L${x.toFixed(1)},${yy.toFixed(1)}`).join(" ") + " Z";

  const gHalfS = shoulder / 2 + 2;
  const gHalfC = fw(chest) / 2 + ease / 2;
  const gHalfW = fw(waist) / 2 + (kind === "maxi" ? 0 : ease / 2);
  const gHalfH = fw(hip) / 2 + ease / 2 + g.flare;
  const left = [[cx - gHalfS, yS], [cx - gHalfC, yC], [cx - gHalfW, yW], [cx - gHalfH, yH], [cx - gHalfH - g.flare, yHem]];
  const gar = [...left, ...[...left].reverse().map(([x, yy]) => [2 * cx - x, yy])];
  const garSmooth = smooth([...left]) + ` L${gar[left.length][0].toFixed(1)},${gar[left.length][1].toFixed(1)} ` + smooth([...left].reverse().map(([x, yy]) => [2 * cx - x, yy])).replace(/^M[^ ]+ /, "") + " Z";

  const legW = fw(hip) / 2 - 3;
  const yAnkle = y(0.95), yFoot = y(1);
  const bottomsHex = kind === "maxi" ? hex : "#efe8dc";
  const armTop = yS + 4, armEnd = y(0.5);
  const armX = shoulder / 2;
  const slV = g.sleeve ? y(g.sleeve) : y(0.33);

  return (
    <svg className="st-avatar" viewBox={`0 0 ${W} ${Hs}`} role="img" aria-label={`Fit preview: ${colour} ${kind} on a ${height} cm figure`}>
      <ellipse cx={cx} cy={yFoot + 6} rx={fw(hip) * 0.8} ry="5" fill="#000" opacity=".07" />
      {/* legs */}
      <path d={`M${cx - legW - 2},${yH} L${cx - 3},${yH} L${cx - 5},${yAnkle} L${cx - legW * 0.75},${yAnkle} Z`} fill={skin} stroke={line} strokeWidth="1" />
      <path d={`M${cx + legW + 2},${yH} L${cx + 3},${yH} L${cx + 5},${yAnkle} L${cx + legW * 0.75},${yAnkle} Z`} fill={skin} stroke={line} strokeWidth="1" />
      <ellipse cx={cx - legW * 0.5} cy={yFoot - 1} rx="11" ry="4" fill={line} opacity=".6" />
      <ellipse cx={cx + legW * 0.5} cy={yFoot - 1} rx="11" ry="4" fill={line} opacity=".6" />
      {/* arms */}
      <path d={`M${cx - armX},${armTop} Q${cx - armX - 10},${y(0.36)} ${cx - armX - 6},${armEnd}`} stroke={skin} strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d={`M${cx + armX},${armTop} Q${cx + armX + 10},${y(0.36)} ${cx + armX + 6},${armEnd}`} stroke={skin} strokeWidth="9" fill="none" strokeLinecap="round" />
      {/* neck + head */}
      <rect x={cx - 5} y={y(0.12)} width="10" height={yS - y(0.12) + 4} fill={skin} />
      <circle cx={cx} cy={top + 0.062 * H} r={0.062 * H} fill={skin} stroke={line} strokeWidth="1" />
      {/* body */}
      <path d={torsoD} fill={skin} stroke={line} strokeWidth="1" strokeLinejoin="round" />
      {/* bottoms */}
      {g.bottoms && (
        <>
          <path d={`M${cx - gHalfH + 2},${yH - 6} L${cx - 2},${yH - 6} L${cx - 6},${yAnkle} L${cx - legW - 6},${yAnkle} Z`} fill={bottomsHex} stroke="#cfc5b5" strokeWidth="1" />
          <path d={`M${cx + gHalfH - 2},${yH - 6} L${cx + 2},${yH - 6} L${cx + 6},${yAnkle} L${cx + legW + 6},${yAnkle} Z`} fill={bottomsHex} stroke="#cfc5b5" strokeWidth="1" />
        </>
      )}
      {/* sleeves */}
      {g.sleeve > 0 && (
        <>
          <path d={`M${cx - armX},${armTop} Q${cx - armX - 11},${y(0.36)} ${cx - armX - 7},${slV}`} stroke={hex} strokeWidth="13" fill="none" strokeLinecap="round" />
          <path d={`M${cx + armX},${armTop} Q${cx + armX + 11},${y(0.36)} ${cx + armX + 7},${slV}`} stroke={hex} strokeWidth="13" fill="none" strokeLinecap="round" />
        </>
      )}
      {/* garment */}
      <path d={garSmooth} fill={hex} stroke="rgba(0,0,0,.18)" strokeWidth="1" strokeLinejoin="round" />
      <path d={`M${cx - 7},${yS} Q${cx},${yS + 14} ${cx + 7},${yS}`} fill="none" stroke="rgba(0,0,0,.22)" strokeWidth="1.2" />
      {/* height ruler */}
      <line x1="12" y1={top} x2="12" y2={yFoot} stroke={line} strokeWidth="1" strokeDasharray="3 3" />
      <text x="16" y={top + 10} fontSize="10" fill="#8a8378">{height} cm</text>
      <text x={W - 6} y={yC + 3} fontSize="9" fill="#8a8378" textAnchor="end">chest {chest}</text>
      <text x={W - 6} y={yW + 3} fontSize="9" fill="#8a8378" textAnchor="end">waist {waist}</text>
      <text x={W - 6} y={yH + 3} fontSize="9" fill="#8a8378" textAnchor="end">hip {hip}</text>
    </svg>
  );
}
