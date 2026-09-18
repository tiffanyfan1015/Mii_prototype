import { useAvatarStore } from "@/store/AvatarStoreProvider";
import CurveStroke from "./CurveStroke";
import SoftShape from "./SoftShape";

export default function Accessories() {
  const accessories = useAvatarStore((state) => state.config.accessories);
  const eyes = useAvatarStore((state) => state.config.eyes);
  const { glasses, glassesColor, earrings, earringColor } = accessories;
  const lensX = 0.35 * eyes.spacing;
  const lensScale = 0.9 + eyes.size * 0.1;
  return <group>
    {glasses !== "none" && <group position={[0, 0.07 + eyes.height, 1.04]}>
      {[-1, 1].map((side) => <group key={side} position={[side * lensX, 0, 0]}>
        <group scale={lensScale}>
          {glasses === "round" ? <mesh><torusGeometry args={[0.235, 0.019, 10, 48]} /><meshStandardMaterial color={glassesColor} metalness={0.55} roughness={0.28} /></mesh> :
            <CurveStroke closed metal radius={glasses === "sunglasses" ? 0.034 : 0.024} color={glassesColor} points={[
              [-0.23, -0.12, 0], [-0.23, 0.12, 0], [-0.15, 0.17, 0],
              [0.15, 0.17, 0], [0.23, 0.12, 0], [0.23, -0.12, 0], [0.14, -0.17, 0], [-0.14, -0.17, 0],
            ]} />}
          {glasses === "cat_eye" && <CurveStroke metal radius={0.031} color={glassesColor} points={[[side * 0.07, 0.17, 0], [side * 0.29, 0.25, 0], [side * 0.23, 0.04, 0]]} />}
          {glasses === "sunglasses" && <SoftShape scale={[0.232, 0.17, 0.018]} color="#293b44" roughness={0.16} />}
        </group>
        <CurveStroke metal radius={0.017} color={glassesColor} points={[[side * 0.23 * lensScale, 0.05, 0], [side * (0.79 - lensX), 0.05, -0.31], [side * (0.98 - lensX), 0.01, -0.72], [side * (0.99 - lensX), -0.06, -1]]} />
      </group>)}
      <CurveStroke metal radius={0.017} color={glassesColor} points={[[-lensX + 0.235 * lensScale, 0.035, 0], [0, 0.075, 0.035], [lensX - 0.235 * lensScale, 0.035, 0]]} />
    </group>}
    {earrings !== "none" && [-1, 1].map((side) => <group key={side} position={[side * 1.02, -0.18, 0.14]}>
      <mesh><sphereGeometry args={[0.051, 20, 16]} /><meshStandardMaterial color={earringColor} metalness={0.6} roughness={0.25} /></mesh>
      {earrings === "hoop" && <mesh position={[side * 0.025, -0.13, 0]} rotation={[0, side * 0.28, 0]}><torusGeometry args={[0.11, 0.023, 10, 32]} /><meshStandardMaterial color={earringColor} metalness={0.7} roughness={0.23} /></mesh>}
      {earrings === "drop" && <>
        <CurveStroke metal color={earringColor} radius={0.013} points={[[0, -0.02, 0], [0, -0.11, 0.015], [0, -0.19, 0]]} />
        <mesh position={[0, -0.235, 0]} scale={[0.062, 0.095, 0.052]}><sphereGeometry args={[1, 20, 16]} /><meshStandardMaterial color={earringColor} metalness={0.4} roughness={0.2} /></mesh>
      </>}
    </group>)}
  </group>;
}
