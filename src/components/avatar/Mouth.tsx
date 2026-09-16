import { useMemo } from "react";
import { CatmullRomCurve3, Vector3 } from "three";
import { useAvatarStore } from "@/store/AvatarStoreProvider";
import SoftShape from "./SoftShape";

export default function Mouth() {
  const mouth = useAvatarStore((state) => state.config.mouth);
  const curve = useMemo(() => new CatmullRomCurve3([
    new Vector3(-0.18, 0.025, 0),
    new Vector3(0, mouth.style === "mouth_03" ? 0.012 : -0.05, 0.015),
    new Vector3(0.18, 0.025, 0),
  ]), [mouth.style]);
  const y = -0.43 + mouth.height;
  const z = 0.92 * Math.sqrt(Math.max(0.1, 1 - (y / 1.03) ** 2)) + 0.016;
  return <group position={[0, y, z]} scale={[mouth.width, 1, 1]}>
    {mouth.style === "mouth_02" ? <>
      <SoftShape scale={[0.19, 0.1, 0.035]} color="#713e41" />
      <SoftShape position={[0, 0.04, 0.024]} scale={[0.135, 0.03, 0.015]} color="#fff7ee" />
      <SoftShape position={[0, -0.045, 0.026]} scale={[0.1, 0.027, 0.013]} color="#d57d80" />
    </> : <mesh><tubeGeometry args={[curve, 20, 0.021, 8, false]} /><meshStandardMaterial color="#91554f" roughness={0.7} /></mesh>}
  </group>;
}
