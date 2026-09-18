import { useAvatarStore } from "@/store/AvatarStoreProvider";
import SoftShape from "./SoftShape";
import SocratesHair from "./SocratesHair";
import SculptedHair from "./SculptedHair";

export default function Hair() {
  const { style, color } = useAvatarStore((state) => state.config.hair);
  if (style.startsWith("socrates_")) return <SocratesHair />;
  if (style === "hair_10") return <SculptedHair cut="curtain" color={color} />;
  if (style === "hair_11") return <SculptedHair cut="wave" color={color} />;
  if (style === "hair_12") return <SculptedHair cut="sweep" color={color} />;
  if (style === "hair_07") return <SculptedHair cut="curly" color={color} />;
  const long = style === "hair_05";
  const bob = style === "hair_04";
  const buns = style === "hair_06";
  const pony = style === "hair_08";
  const pixie = style === "hair_09";
  return <group>
    {/* The back volume and cap overlap inside the head, leaving a clean hairline. */}
    <SoftShape position={[0, 0.14, -0.32]} scale={[1.015, 0.98, 0.73]} color={color} />
    <mesh position={[0, 0.08, -0.04]} scale={[1.025, 1.045, 0.96]} castShadow>
      <sphereGeometry args={[1, 40, 28, 0, Math.PI * 2, 0, 1.12]} />
      <meshStandardMaterial color={color} roughness={0.72} />
    </mesh>
    {(bob || long) && [-1, 1].map((side) => <SoftShape key={side} position={[side * 0.84, long ? -0.3 : -0.12, -0.06]} rotation={[0, 0, side * 0.07]} scale={[0.25, long ? 1.03 : 0.7, 0.59]} color={color} />)}
    {long && <SoftShape position={[0, -0.32, -0.58]} scale={[0.94, 0.98, 0.43]} color={color} />}
    {buns && [-1, 1].map((side) => <SoftShape key={side} position={[side * 0.93, 0.69, -0.24]} scale={[0.37, 0.37, 0.36]} color={color} />)}
    {pixie ? <>
      {[0, 1, 2, 3].map((i) => <SoftShape key={i} position={[-0.55 + i * 0.29, 0.77 + i * 0.04, 0.53]} rotation={[0, 0, -0.5]} scale={[0.32, 0.22, 0.26]} color={color} />)}
    </> : style === "hair_02" ? <>
      <SoftShape position={[-0.25, 0.92, 0.29]} rotation={[0, 0, -0.22]} scale={[0.67, 0.33, 0.57]} color={color} />
      <SoftShape position={[0.4, 0.78, 0.43]} rotation={[0, 0, 0.32]} scale={[0.5, 0.28, 0.46]} color={color} />
    </> : style === "hair_03" || bob ? <>
      <SoftShape position={[-0.32, 0.66, 0.6]} rotation={[0, 0, -0.13]} scale={[0.53, 0.21, 0.29]} color={color} />
      <SoftShape position={[0.37, 0.69, 0.58]} rotation={[0, 0, 0.18]} scale={[0.47, 0.19, 0.29]} color={color} />
    </> : <>
      <SoftShape position={[-0.29, 0.67, 0.58]} rotation={[0, 0, -0.35]} scale={[0.66, 0.25, 0.32]} color={color} />
      <SoftShape position={[0.55, 0.63, 0.49]} rotation={[0, 0, 0.48]} scale={[0.34, 0.24, 0.31]} color={color} />
    </>}
    {!bob && !long && [-1, 1].map((side) => <SoftShape key={side} position={[side * 0.93, 0.18, 0.01]} scale={[0.115, 0.37, 0.35]} color={color} />)}
    {pony && <group>
      <SoftShape position={[0.47, 0.77, -0.68]} scale={[0.28, 0.29, 0.26]} color="#ba8d61" />
      <SoftShape position={[0.6, 0.21, -0.85]} rotation={[0, 0, 0.27]} scale={[0.36, 0.77, 0.35]} color={color} />
      <SoftShape position={[0.78, -0.34, -0.77]} rotation={[0, 0, 0.5]} scale={[0.25, 0.39, 0.26]} color={color} />
    </group>}
  </group>;
}
