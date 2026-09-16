import { useMemo } from "react";
import { Vector2 } from "three";
import { useAvatarStore } from "@/store/AvatarStoreProvider";
import SoftShape from "./SoftShape";

export default function SocratesRobe() {
  const clothes = useAvatarStore((state) => state.config.clothes);
  const skin = useAvatarStore((state) => state.config.skinColor);
  const mantle = clothes.top === "robe_mantle";
  const outline = useMemo(() => [[0, 0.60], [0.62, 0.60], [0.71, 0.66], [0.69, 0.85],
    [0.59, 1.42], [0.53, 1.85], [0.55, 2.28], [0.52, 2.43], [0.37, 2.54], [0.18, 2.58], [0, 2.58]
  ].map(([radius, y]) => new Vector2(radius, y)), []);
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
    <SoftShape position={[0.22, 2.16, 0.37]} rotation={[0, 0, -0.58]} scale={[0.14, 0.57, 0.055]} color={clothes.bottomColor} />
    <SoftShape position={[0.5, 2.37, -0.005]} rotation={[0, 0, -0.35]} scale={[0.17, 0.25, 0.37]} color={clothes.bottomColor} />
    <SoftShape position={[0.42, 2.36, 0.28]} scale={[0.07, 0.07, 0.022]} color="#b39861" roughness={0.42} />
    {mantle && <>
      <SoftShape position={[-0.28, 1.62, 0.36]} rotation={[0, 0, -0.13]} scale={[0.30, 0.70, 0.075]} color={clothes.bottomColor} />
      <SoftShape position={[-0.51, 2.33, -0.015]} scale={[0.25, 0.28, 0.40]} color={clothes.bottomColor} />
      <SoftShape position={[0, 1.80, -0.37]} scale={[0.58, 0.67, 0.12]} color={clothes.bottomColor} />
    </>}
  </group>;
}
