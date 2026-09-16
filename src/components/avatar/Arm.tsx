import { useAvatarStore } from "@/store/AvatarStoreProvider";
import SoftShape from "./SoftShape";

export default function Arm({ side }: { side: "left" | "right" }) {
  const direction = side === "left" ? -1 : 1;
  const skin = useAvatarStore((state) => state.config.skinColor);
  const clothes = useAvatarStore((state) => state.config.clothes);
  const robe = clothes.top.startsWith("robe_");
  return <group position={[direction * 0.64, 2.39, 0]} rotation={[0, 0, direction * 0.17]}>
    <SoftShape position={[0, -0.32, 0]} scale={[0.21, 0.49, 0.235]} color={robe ? skin : clothes.topColor} />
    {robe && <SoftShape position={[0, -0.10, 0]} scale={[0.245, 0.26, 0.26]} color={clothes.topColor} />}
    <SoftShape position={[0, -0.74, 0.025]} scale={[0.162, 0.24, 0.175]} color={skin} />
    <SoftShape position={[-direction * 0.125, -0.73, 0.1]} scale={[0.07, 0.11, 0.085]} color={skin} />
    {!robe && <mesh position={[0, -0.64, 0]}><cylinderGeometry args={[0.168, 0.17, 0.075, 32]} /><meshStandardMaterial color={clothes.topColor} roughness={0.9} /></mesh>}
  </group>;
}
