import { useAvatarStore } from "@/store/AvatarStoreProvider";
import SoftShape from "./SoftShape";

export default function Nose() {
  const nose = useAvatarStore((state) => state.config.nose);
  const color = useAvatarStore((state) => state.config.skinColor);
  const y = -0.17 + nose.height;
  const z = 0.92 * Math.sqrt(1 - (y / 1.03) ** 2);
  const round = nose.style === "nose_02";
  const small = nose.style === "nose_03";
  return <group position={[0, y, z]} scale={nose.size}>
    <SoftShape position={[0, 0, 0.025]} scale={[round ? 0.115 : 0.085, small ? 0.065 : 0.115, small ? 0.065 : 0.115]} color={color} />
  </group>;
}
