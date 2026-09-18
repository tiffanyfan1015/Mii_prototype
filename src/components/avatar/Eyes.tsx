import { useAvatarStore } from "@/store/AvatarStoreProvider";
import SoftShape from "./SoftShape";
import CurveStroke from "./CurveStroke";

export default function Eyes() {
  const eyes = useAvatarStore((state) => state.config.eyes);
  const hairColor = useAvatarStore((state) => state.config.hair.color);
  const female = useAvatarStore((state) => state.config.gender === "female");
  const socrates = useAvatarStore((state) => state.kind === "socrates");
  const narrow = eyes.style === "eye_02" || eyes.style === "eye_05";
  const dot = eyes.style === "eye_03";
  const almond = eyes.style === "eye_04";
  const smiling = eyes.style === "eye_06";
  const bright = eyes.style === "eye_07";
  const gentle = eyes.style === "eye_08";
  const y = 0.07 + eyes.height;
  return <group>
    {([-1, 1] as const).map((side) => {
      const x = side * 0.35 * eyes.spacing;
      const z = 0.92 * Math.sqrt(Math.max(0.1, 1 - x * x - (y / 1.03) ** 2));
      return <group key={side} position={[x, y, z]} rotation={[0, side * 0.12, side * eyes.rotation * Math.PI / 180]} scale={eyes.size}>
        {smiling ? <CurveStroke points={[[-0.13, -0.01, 0.04], [0, 0.07, 0.06], [0.13, -0.01, 0.04]]} color={eyes.color} radius={0.025} /> : <group rotation={[0, 0, almond ? -side * 0.16 : gentle ? -side * 0.23 : 0]} scale={[almond || gentle ? 1.14 : bright ? 1.12 : 1, almond || gentle ? 0.77 : bright ? 1.07 : 1, 1]}>
        {!dot && <SoftShape scale={[0.155, narrow ? 0.105 : 0.205, 0.045]} color="#fff9f0" />}
        <SoftShape position={[0, 0, 0.041]} scale={[dot ? 0.074 : 0.084, narrow ? 0.08 : 0.137, 0.03]} color={eyes.color} roughness={0.38} />
        <SoftShape position={[0, -0.008, 0.063]} scale={[0.043, narrow ? 0.058 : 0.097, 0.014]} color="#29252b" roughness={0.32} />
        <SoftShape position={[-0.022, 0.044, 0.078]} scale={[0.023, 0.03, 0.009]} color="#ffffff" roughness={0.2} />
        {bright && <SoftShape position={[0.033, -0.045, 0.077]} scale={[0.012, 0.018, 0.008]} color="#fff8e1" />}
        {gentle && <CurveStroke color={hairColor} radius={0.014} points={[[-0.14, 0.08, 0.02], [0, 0.192, 0.04], [0.14, 0.08, 0.02]]} />}
        {eyes.style === "eye_05" && <CurveStroke color={hairColor} radius={0.021} points={[[-0.15, 0.07, 0.052], [0, 0.08, 0.073], [0.15, 0.07, 0.052]]} />}
        </group>}
        <group position={[0, narrow ? 0.245 : 0.3, -0.025]} rotation={[0, 0, -side * (socrates ? 0.17 : 0.08)]}>
          <CurveStroke color={hairColor} radius={socrates ? 0.042 : female ? 0.021 : 0.028} points={[[-0.16, -0.008, -0.016], [-0.07, 0.02, 0], [0.07, 0.02, 0], [0.16, -0.008, -0.016]]} />
        </group>
        {female && !dot && <SoftShape position={[side * 0.125, narrow ? 0.085 : 0.145, 0.026]} rotation={[0, 0, side * 0.65]} scale={[0.075, 0.023, 0.022]} color={hairColor} />}
      </group>;
    })}
  </group>;
}
