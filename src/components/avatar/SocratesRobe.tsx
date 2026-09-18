import { useMemo } from "react";
import { SplineCurve, Vector2 } from "three";
import { useAvatarStore } from "@/store/AvatarStoreProvider";
import SoftShape from "./SoftShape";
import CurveStroke from "./CurveStroke";

export default function SocratesRobe() {
  const clothes = useAvatarStore((state) => state.config.clothes);
  const skin = useAvatarStore((state) => state.config.skinColor);
  const mantle = clothes.top === "robe_mantle";
  const belted = clothes.top === "robe_belted";
  const trim = clothes.top === "robe_trim";
  const outline = useMemo(() => new SplineCurve([[0, 0.60], [0.62, 0.60], [0.71, 0.66], [0.69, 0.85],
    [0.59, 1.42], [0.53, 1.85], [0.55, 2.28], [0.52, 2.43], [0.37, 2.54], [0.18, 2.58], [0, 2.58]
  ].map(([radius, y]) => new Vector2(radius, y))).getPoints(80).map((p) => new Vector2(Math.max(0, p.x), p.y)), []);
  return <group>
    <SoftShape position={[0, 2.65, 0]} scale={[0.19, 0.24, 0.19]} color={skin} />
    <mesh castShadow receiveShadow scale={[1, 1, 0.69]}>
      <latheGeometry args={[outline, 64]} /><meshStandardMaterial color={clothes.topColor} roughness={0.94} />
    </mesh>
    {/* Raised folds follow the flared front of the tunic. */}
    {[-0.43, -0.23, 0, 0.23, 0.43].map((x) => <SoftShape key={x} position={[x, 1.17, 0.38 - Math.abs(x) * 0.15]}
      rotation={[0, 0, -x * 0.12]} scale={[0.036, 0.48, 0.06]} color={clothes.topColor} roughness={0.95} />)}
    <mesh position={[0, 0.7, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.69, 1]}>
      <torusGeometry args={[0.694, 0.028, 10, 64]} /><meshStandardMaterial color={clothes.bottomColor} roughness={0.9} />
    </mesh>
    {!belted && <SoftShape position={[0.22, 2.16, 0.37]} rotation={[0, 0, -0.58]} scale={[0.14, 0.57, 0.055]} color={clothes.bottomColor} />}
    <SoftShape position={[0.5, 2.37, -0.005]} rotation={[0, 0, -0.35]} scale={[0.17, 0.25, 0.37]} color={clothes.bottomColor} />
    <SoftShape position={[0.42, 2.36, 0.28]} scale={[0.07, 0.07, 0.022]} color="#b39861" roughness={0.42} />
    {mantle && <>
      <SoftShape position={[-0.28, 1.62, 0.36]} rotation={[0, 0, -0.13]} scale={[0.30, 0.70, 0.075]} color={clothes.bottomColor} />
      <SoftShape position={[-0.51, 2.33, -0.015]} scale={[0.25, 0.28, 0.40]} color={clothes.bottomColor} />
      <SoftShape position={[0, 1.80, -0.37]} scale={[0.58, 0.67, 0.12]} color={clothes.bottomColor} />
    </>}
    {belted && <>
      <mesh position={[0, 1.76, 0]} scale={[1, 1, 0.69]}><cylinderGeometry args={[0.55, 0.55, 0.10, 64, 1, true]} /><meshStandardMaterial color={clothes.bottomColor} roughness={0.86} /></mesh>
      <SoftShape position={[0.17, 1.76, 0.376]} scale={[0.052, 0.06, 0.025]} color={clothes.bottomColor} />
      {[0, 1].map((i) => <CurveStroke key={i} color={clothes.bottomColor} radius={0.02} points={[[0.17, 1.76, 0.39], [0.11 + i * 0.13, 1.5, 0.405], [0.13 + i * 0.1, 1.23 - i * 0.08, 0.42]]} />)}
    </>}
    {trim && <>
      <mesh position={[0, 2.565, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.75, 1]}><torusGeometry args={[0.25, 0.023, 10, 48]} /><meshStandardMaterial color="#c5a66b" roughness={0.4} metalness={0.4} /></mesh>
      {[-1, 1].map((side) => <CurveStroke key={side} color="#c5a66b" radius={0.014} points={[[side * 0.43, 2.36, 0.235], [side * 0.4, 1.95, 0.258], [side * 0.42, 1.4, 0.294], [side * 0.5, 0.76, 0.35]]} />)}
      <mesh position={[0, 0.77, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.69, 1]}><torusGeometry args={[0.705, 0.012, 10, 64]} /><meshStandardMaterial color="#c5a66b" roughness={0.5} /></mesh>
    </>}
  </group>;
}
