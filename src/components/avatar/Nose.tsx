import { useAvatarStore } from "@/store/AvatarStoreProvider";
import SoftShape from "./SoftShape";
import SculptedNose from "./SculptedNose";

export default function Nose() {
  const nose = useAvatarStore((state) => state.config.nose);
  const color = useAvatarStore((state) => state.config.skinColor);
  const y = -0.17 + nose.height;
  const z = 0.92 * Math.sqrt(1 - (y / 1.03) ** 2);
  const round = nose.style === "nose_02";
  const small = nose.style === "nose_03";
  if (nose.style === "nose_07" || nose.style === "nose_08") return <group position={[0, y + 0.035, z]} scale={nose.size}><SculptedNose roman={nose.style === "nose_08"} color={color} /></group>;
  if (nose.style === "nose_04") return <group position={[0, y, z]} scale={nose.size}>
    <SoftShape position={[0, 0.06, 0.02]} scale={[0.065, 0.18, 0.09]} color={color} />
    <SoftShape position={[0, -0.05, 0.09]} scale={[0.09, 0.08, 0.13]} color={color} />
  </group>;
  if (nose.style === "nose_05") return <group position={[0, y, z]} scale={nose.size}>
    <SoftShape scale={[0.15, 0.1, 0.14]} color={color} />
    {[-1, 1].map((side) => <SoftShape key={side} position={[side * 0.105, -0.035, 0.015]} scale={[0.063, 0.055, 0.085]} color={color} />)}
  </group>;
  if (nose.style === "nose_06") return <group position={[0, y, z]} scale={nose.size}>
    <SoftShape position={[0, 0.016, 0.045]} rotation={[-0.25, 0, 0]} scale={[0.092, 0.075, 0.115]} color={color} />
    {[-1, 1].map((side) => <SoftShape key={side} position={[side * 0.046, -0.043, 0.10]} scale={[0.018, 0.012, 0.016]} color="#b47865" />)}
  </group>;
  return <group position={[0, y, z]} scale={nose.size}>
    <SoftShape position={[0, 0, 0.025]} scale={[round ? 0.115 : 0.085, small ? 0.065 : 0.115, small ? 0.065 : 0.115]} color={color} />
  </group>;
}
