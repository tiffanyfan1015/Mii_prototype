import { useAvatarStore } from "@/store/AvatarStoreProvider";
import SoftShape from "./SoftShape";
import StatueHair from "./StatueHair";
import SculptedHair from "./SculptedHair";

export default function SocratesHair() {
  const { style, color } = useAvatarStore((state) => state.config.hair);
  if (style === "socrates_statue") return <StatueHair />;
  if (style === "socrates_draped") return <SculptedHair cut="draped" color={color} />;
  if (style === "socrates_ripple") return <SculptedHair cut="ripple" color={color} />;
  const curls = style === "socrates_curls";
  const waves = style === "socrates_waves";
  const crop = style === "socrates_crop";
  return <group>
    <SoftShape position={[0, -0.01, -0.64]} scale={[0.9, 0.74, 0.34]} color={color} />
    {[-1, 1].map((side) => <group key={side}>
      <SoftShape position={[side * 0.92, 0.16, -0.23]} rotation={[0, 0, -side * 0.16]} scale={[crop ? 0.09 : 0.16, 0.4, 0.46]} color={color} />
      <SoftShape position={[side * 0.88, -0.15, 0.21]} scale={[0.105, 0.22, 0.17]} color={color} />
      {Array.from({ length: curls ? 7 : 4 }, (_, index) => <SoftShape key={index}
        position={[side * (0.92 + Math.sin(index * 1.7) * 0.025), 0.46 - index * (curls ? 0.105 : 0.14), -0.07]}
        scale={[crop ? 0.07 : curls ? 0.16 : 0.11, curls ? 0.14 : 0.10, crop ? 0.12 : 0.2]} color={color} />)}
      {waves && [0, 1, 2, 3].map((i) => <SoftShape key={i} position={[side * (0.93 + Math.sin(i * 2) * 0.045), 0.36 - i * 0.24, -0.15]} rotation={[0, 0, side * (i % 2 ? 0.22 : -0.22)]} scale={[0.2, 0.29, 0.36]} color={color} />)}
    </group>)}
    {style === "socrates_swept" && <>
      <SoftShape position={[0, 0.72, -0.34]} scale={[0.85, 0.36, 0.67]} color={color} />
      {[-0.55, -0.27, 0, 0.27, 0.55].map((x) => <SoftShape key={x} position={[x, 0.87 - Math.abs(x) * 0.22, -0.04]} rotation={[0.35, 0, x * 0.15]} scale={[0.2, 0.15, 0.45]} color={color} />)}
    </>}
    {style === "socrates_tied" && <>
      <SoftShape position={[0, 0.44, -0.59]} scale={[0.9, 0.55, 0.45]} color={color} />
      <SoftShape position={[0, 0.83, -0.65]} scale={[0.33, 0.28, 0.3]} color={color} />
      <SoftShape position={[0, 0.69, -0.73]} scale={[0.32, 0.06, 0.3]} color="#9d8155" />
    </>}
  </group>;
}
