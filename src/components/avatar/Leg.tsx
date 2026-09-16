import { useAvatarStore } from "@/store/AvatarStoreProvider";
import SoftShape from "./SoftShape";

export default function Leg({ side }: { side: "left" | "right" }) {
  const direction = side === "left" ? -1 : 1;
  const color = useAvatarStore((state) => state.config.clothes.bottomColor);
  const skin = useAvatarStore((state) => state.config.skinColor);
  const robe = useAvatarStore((state) => state.config.clothes.top.startsWith("robe_"));
  if (robe) return <group position={[direction * 0.29, 0, 0]}>
    <SoftShape position={[0, 0.65, 0]} scale={[0.15, 0.36, 0.17]} color={skin} />
    <SoftShape position={[0, 0.265, 0.13]} scale={[0.235, 0.065, 0.36]} color="#715542" />
    <SoftShape position={[0, 0.34, 0.13]} scale={[0.21, 0.105, 0.32]} color={skin} />
    {[0.12, 0.30].map((z) => <SoftShape key={z} position={[0, 0.42, z]} scale={[0.22, 0.035, 0.055]} color="#8b6c4e" />)}
    <mesh position={[0, 0.50, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.156, 0.03, 10, 24]} /><meshStandardMaterial color="#8b6c4e" roughness={0.9} /></mesh>
  </group>;
  return <group position={[direction * 0.29, 0, 0]}>
    <SoftShape position={[0, 0.99, 0]} scale={[0.23, 0.64, 0.245]} color={color} />
    <SoftShape position={[0, 0.3, 0.13]} scale={[0.265, 0.1, 0.39]} color="#e9e5de" />
    <SoftShape position={[0, 0.38, 0.1]} scale={[0.265, 0.17, 0.37]} color="#41414b" />
    {[0, 1, 2].map((lace) => <SoftShape key={lace} position={[0, 0.508 - lace * 0.017, 0.16 + lace * 0.07]} scale={[0.125, 0.018, 0.018]} color="#f5eee3" />)}
  </group>;
}
