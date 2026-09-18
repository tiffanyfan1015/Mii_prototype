import { useEffect, useMemo } from "react";
import { SphereGeometry } from "three";

export default function SculptedNose({ roman, color }: { roman: boolean; color: string }) {
  const geometry = useMemo(() => {
    const geo = new SphereGeometry(1, 32, 28);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      p.setXYZ(i, x * (roman ? 0.086 : 0.065) * (1 - 0.22 * y), y * (roman ? 0.18 : 0.14), z * (roman ? 0.14 : 0.09) + (1 - y) * 0.025);
    }
    geo.computeVertexNormals(); return geo;
  }, [roman]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} castShadow><meshStandardMaterial color={color} roughness={0.72} /></mesh>;
}
