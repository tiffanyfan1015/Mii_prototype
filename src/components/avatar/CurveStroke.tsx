import { useMemo } from "react";
import { CatmullRomCurve3, Vector3 } from "three";

export default function CurveStroke({ points, color, radius = 0.02, closed = false, metal = false }: {
  points: [number, number, number][]; color: string; radius?: number; closed?: boolean; metal?: boolean;
}) {
  const curve = useMemo(() => new CatmullRomCurve3(points.map((p) => new Vector3(...p)), closed), [points, closed]);
  return <mesh><tubeGeometry args={[curve, 40, radius, 8, closed]} /><meshStandardMaterial color={color} roughness={metal ? 0.28 : 0.7} metalness={metal ? 0.55 : 0} /></mesh>;
}
