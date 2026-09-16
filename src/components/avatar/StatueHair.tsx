import { useEffect, useMemo } from "react";
import { CatmullRomCurve3, TubeGeometry, Vector3 } from "three";
import { useAvatarStore } from "@/store/AvatarStoreProvider";

type Point = [number, number, number];
// Tapered S-shaped locks keep the sculpture's flowing ridges instead of bead-like curls.
function HairLock({ points, radius, color }: { points: Point[]; radius: number; color: string }) {
  const geometry = useMemo(() => {
    const curve = new CatmullRomCurve3(points.map((point) => new Vector3(...point)));
    const tube = new TubeGeometry(curve, 36, radius, 10, false);
    const positions = tube.attributes.position;
    for (let ring = 0; ring <= 36; ring++) {
      const t = ring / 36;
      const center = curve.getPointAt(t);
      const taper = 0.12 + 0.88 * Math.pow(Math.sin(Math.PI * t), 0.4);
      for (let segment = 0; segment <= 10; segment++) {
        const index = ring * 11 + segment;
        positions.setXYZ(index,
          center.x + (positions.getX(index) - center.x) * taper,
          center.y + (positions.getY(index) - center.y) * taper,
          center.z + (positions.getZ(index) - center.z) * taper);
      }
    }
    tube.computeVertexNormals();
    return tube;
  }, [points, radius]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh castShadow receiveShadow><primitive object={geometry} attach="geometry" /><meshStandardMaterial color={color} roughness={0.83} /></mesh>;
}

// Module-level paths stay stable when users change color or face proportions.
const sideLocks: Point[][] = [];
for (const side of [-1, 1]) {
  for (let layer = 0; layer < 3; layer++) {
    const back = layer * 0.25;
    sideLocks.push([
      [side * 0.59, 0.88, 0.02 - back],
      [side * 0.79, 0.72, 0.25 - back],
      [side * 0.83, 0.51, 0.42 - back],
      [side * 1.00, 0.29, 0.35 - back],
      [side * 1.04, 0.07, 0.25 - back],
      [side * 0.96, -0.14, 0.29 - back],
      [side * 1.03, -0.32, 0.08 - back],
      [side * 0.87, -0.54, -0.06 - back],
    ]);
  }
}
const rearLocks: Point[][] = Array.from({ length: 7 }, (_, index) => {
  const angle = Math.PI + (index + 0.5) * Math.PI / 7;
  return Array.from({ length: 8 }, (_, step): Point => {
    const y = 0.9 - step * 0.205;
    const wave = angle + Math.sin(step * 1.7 + index * 0.5) * 0.07;
    const r = Math.sqrt(Math.max(0.08, 1 - y * y)) * 1.045;
    return [Math.cos(wave) * r, y, Math.sin(wave) * r * 0.94 - 0.065];
  });
});
const crownLocks: Point[][] = [-0.36, 0, 0.36].map((x) => [
  [x - 0.13, 0.86, -0.43], [x - 0.06, 1.015, -0.30],
  [x + 0.09, 1.025, -0.27], [x + 0.15, 0.90, -0.43],
]);

export default function StatueHair() {
  const color = useAvatarStore((state) => state.config.hair.color);
  return <group>
    <mesh castShadow receiveShadow scale={[1.025, 1.01, 0.94]} position={[0, 0, -0.04]}>
      <sphereGeometry args={[1, 40, 28, Math.PI, Math.PI, 0.28, 2.0]} />
      <meshStandardMaterial color={color} roughness={0.88} />
    </mesh>
    {rearLocks.map((points, index) => <HairLock key={"rear-" + index} points={points} radius={0.09} color={color} />)}
    {sideLocks.map((points, index) => <HairLock key={"side-" + index} points={points} radius={index % 3 === 0 ? 0.10 : 0.115} color={color} />)}
    {crownLocks.map((points, index) => <HairLock key={"crown-" + index} points={points} radius={0.085} color={color} />)}
  </group>;
}
