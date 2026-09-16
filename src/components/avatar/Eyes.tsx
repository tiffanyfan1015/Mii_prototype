import { useAvatarStore } from "@/store/AvatarStoreProvider";
import SoftShape from "./SoftShape";

export default function Eyes() {
  const eyes = useAvatarStore((state) => state.config.eyes);
  const hairColor = useAvatarStore((state) => state.config.hair.color);
  const female = useAvatarStore((state) => state.config.gender === "female");
  const socrates = useAvatarStore((state) => state.kind === "socrates");
  const narrow = eyes.style === "eye_02";
  const dot = eyes.style === "eye_03";
  const y = 0.07 + eyes.height;
  return <group>
    {([-1, 1] as const).map((side) => {
      const x = side * 0.35 * eyes.spacing;
      const z = 0.92 * Math.sqrt(Math.max(0.1, 1 - x * x - (y / 1.03) ** 2));
      return <group key={side} position={[x, y, z]} rotation={[0, side * 0.12, side * eyes.rotation * Math.PI / 180]} scale={eyes.size}>
        {!dot && <SoftShape scale={[0.155, narrow ? 0.105 : 0.205, 0.045]} color="#fff9f0" />}
        <SoftShape position={[0, 0, 0.041]} scale={[dot ? 0.074 : 0.084, narrow ? 0.08 : 0.137, 0.03]} color={eyes.color} roughness={0.38} />
        <SoftShape position={[0, -0.008, 0.063]} scale={[0.043, narrow ? 0.058 : 0.097, 0.014]} color="#29252b" roughness={0.32} />
        <SoftShape position={[-0.022, 0.044, 0.078]} scale={[0.023, 0.03, 0.009]} color="#ffffff" roughness={0.2} />
        <SoftShape position={[0, narrow ? 0.245 : 0.3, -0.025]} rotation={[0, 0, -side * (socrates ? 0.17 : 0.08)]} scale={[socrates ? 0.23 : 0.175, socrates ? 0.06 : female ? 0.026 : 0.036, socrates ? 0.05 : 0.029]} color={hairColor} />
        {female && !dot && <SoftShape position={[side * 0.125, narrow ? 0.085 : 0.145, 0.026]} rotation={[0, 0, side * 0.65]} scale={[0.075, 0.023, 0.022]} color={hairColor} />}
      </group>;
    })}
  </group>;
}
