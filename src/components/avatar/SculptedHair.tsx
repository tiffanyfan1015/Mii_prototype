import { useEffect, useMemo } from "react";
import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute } from "three";
import CurveStroke from "./CurveStroke";

type Cut = "curtain" | "wave" | "sweep" | "curly" | "draped" | "ripple";

// A continuous scalp and skirt: the silhouette has no intersecting ball-shaped locks.
function point(phi: number, t: number, cut: Cut, offset = 0): [number, number, number] {
  const front = Math.max(0, Math.sin(phi));
  const philosopher = cut === "draped" || cut === "ripple";
  const long = cut === "wave" || cut === "draped";
  const parted = cut === "curtain" || cut === "wave";
  const edge = philosopher ? 2.12 - 1.63 * front ** 3 : cut === "sweep" ? 1.82 - 0.74 * front ** 2 : cut === "wave" ? 2.42 - 1.28 * front ** 4 - 0.16 * front ** 20 + 0.055 * Math.cos(phi * 8) * (1 - front ** 4) : 2.25 - 1.11 * front ** 4 - (parted ? 0.16 * front ** 20 : 0);
  const theta = Math.max(0.002, t * edge);
  const skirt = Math.max(0, theta - 1.48);
  const wave = (cut === "wave" || cut === "ripple" || cut === "curly") ? (1 + Math.sin(phi * (cut === "curly" ? 12 : 9) + theta * 5)) * 0.025 * Math.sin(theta) : 0;
  const flow = cut === "wave" ? Math.min(1, Math.max(0, (theta - 0.65) / 0.85)) : 0;
  const undulation = flow * (0.10 + 0.10 * Math.sin(theta * 8.5 - 1.1 + Math.cos(phi * 2) * 0.35));
  const radial = (theta > 1.48 ? Math.max(Math.sin(theta), long ? 0.96 : 0.89) : Math.sin(theta)) + wave + undulation;
  const lift = cut === "sweep" ? Math.sin(theta) * front * 0.16 : 0;
  return [
    Math.cos(phi) * radial * (1.04 + offset),
    Math.cos(theta) * (1.085 + offset) - skirt * (long ? 0.62 : 0.08) + lift,
    Math.sin(phi) * radial * (0.975 + offset) + (cut === "wave" ? flow * 0.045 * Math.sin(theta * 8.5 + phi * 4) : 0),
  ];
}

export default function SculptedHair({ cut, color }: { cut: Cut; color: string }) {
  const geometry = useMemo(() => {
    const vertices: number[] = [], indices: number[] = [];
    const columns = 96, rows = 48;
    for (let row = 0; row <= rows; row++) for (let col = 0; col <= columns; col++) vertices.push(...point(col / columns * Math.PI * 2, row / rows, cut));
    for (let row = 0; row < rows; row++) for (let col = 0; col < columns; col++) {
      const a = row * (columns + 1) + col, b = a + columns + 1;
      indices.push(a, a + 1, b, a + 1, b + 1, b);
    }
    const mesh = new BufferGeometry();
    mesh.setAttribute("position", new Float32BufferAttribute(vertices, 3));
    mesh.setIndex(indices); mesh.computeVertexNormals();
    return mesh;
  }, [cut]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const strandColor = new Color(color).lerp(new Color("#e8dac2"), 0.12).getStyle();
  return <group>
    <mesh geometry={geometry} castShadow receiveShadow><meshStandardMaterial color={color} side={DoubleSide} roughness={0.57} /></mesh>
    {Array.from({ length: 13 }, (_, i) => {
      const phi = (i + 0.3) / 13 * Math.PI * 2;
      const points = Array.from({ length: 36 }, (_, j) => point(phi + Math.sin(j / 35 * Math.PI) * 0.07, 0.20 + j / 35 * 0.76, cut, 0.014));
      return <CurveStroke key={i} points={points} radius={0.005} color={strandColor} />;
    })}
  </group>;
}
