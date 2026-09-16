import { useAvatarStore } from "@/store/AvatarStoreProvider";
import SoftShape from "./SoftShape";
import StatueHair from "./StatueHair";

export default function SocratesHair() {
  const { style, color } = useAvatarStore((state) => state.config.hair);
  if (style === "socrates_statue") return <StatueHair />;
  const curls = style === "socrates_curls";
  return <group>
    <SoftShape position={[0, -0.01, -0.64]} scale={[0.9, 0.74, 0.34]} color={color} />
    {[-1, 1].map((side) => <group key={side}>
      <SoftShape position={[side * 0.92, 0.16, -0.23]} rotation={[0, 0, -side * 0.16]} scale={[0.16, 0.4, 0.46]} color={color} />
      <SoftShape position={[side * 0.88, -0.15, 0.21]} scale={[0.105, 0.22, 0.17]} color={color} />
      {Array.from({ length: curls ? 7 : 4 }, (_, index) => <SoftShape key={index}
        position={[side * (0.92 + Math.sin(index * 1.7) * 0.025), 0.46 - index * (curls ? 0.105 : 0.14), -0.07]}
        scale={[curls ? 0.16 : 0.11, curls ? 0.14 : 0.10, 0.2]} color={color} />)}
    </group>)}
    {style === "socrates_swept" && <>
      <SoftShape position={[0, 0.72, -0.34]} scale={[0.85, 0.36, 0.67]} color={color} />
      {[-0.55, -0.27, 0, 0.27, 0.55].map((x) => <SoftShape key={x} position={[x, 0.87 - Math.abs(x) * 0.22, -0.04]} rotation={[0.35, 0, x * 0.15]} scale={[0.2, 0.15, 0.45]} color={color} />)}
    </>}
  </group>;
}
