import { useAvatarStore } from "@/store/AvatarStoreProvider";
import SoftShape from "./SoftShape";

export default function Beard() {
  const { style, color } = useAvatarStore((state) => state.config.beard);
  if (style === "none") return null;
  const short = style === "beard_short";
  const long = style === "beard_long";
  return <group>
    {[-1, 1].map((side) => <group key={side}>
      <SoftShape position={[side * 0.49, -0.51, 0.59]} rotation={[0, side * -0.2, side * -0.22]} scale={[0.23, short ? 0.28 : 0.39, 0.27]} color={color} />
      <SoftShape position={[side * 0.3, -0.77, 0.52]} rotation={[0, 0, side * -0.25]} scale={[0.29, short ? 0.19 : 0.32, 0.32]} color={color} />
      <SoftShape position={[side * 0.16, -0.325, 0.88]} rotation={[0, 0, side * -0.18]} scale={[0.20, 0.071, 0.085]} color={color} />
      {!short && [0, 1, 2].map((index) => <SoftShape key={index} position={[side * (0.48 - index * 0.065), -0.61 - index * 0.15, 0.77 - index * 0.045]} scale={[0.135, 0.16, 0.095]} color={color} />)}
    </group>)}
    <SoftShape position={[0, long ? -1.0 : short ? -0.79 : -0.9, 0.43]} scale={[short ? 0.33 : 0.4, long ? 0.52 : short ? 0.18 : 0.30, 0.32]} color={color} />
    {!short && [-0.16, 0, 0.16].map((x) => <SoftShape key={x} position={[x, long ? -1.16 : -0.96, 0.7]} scale={[0.1, long ? 0.3 : 0.15, 0.065]} color={color} />)}
  </group>;
}
