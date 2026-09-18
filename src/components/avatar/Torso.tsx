import { useMemo } from "react";
import { SplineCurve, Vector2 } from "three";
import { useAvatarStore } from "@/store/AvatarStoreProvider";
import SoftShape from "./SoftShape";
import GarmentDetails from "./GarmentDetails";

export default function Torso() {
  const skin = useAvatarStore((state) => state.config.skinColor);
  const clothes = useAvatarStore((state) => state.config.clothes);
  const female = useAvatarStore((state) => state.config.gender === "female");
  const outline = useMemo(() => new SplineCurve([
    [0, 1.38], [0.4, 1.38], [female ? 0.62 : 0.55, 1.43],
    [0.58, 1.6], [female ? 0.46 : 0.57, 1.98],
    [0.55, 2.32], [0.51, 2.46], [0.37, 2.56], [0.21, 2.59], [0, 2.59],
  ].map(([radius, height]) => new Vector2(radius, height))).getPoints(72).map((p) => new Vector2(Math.max(0, p.x), p.y)), [female]);
  return <group>
    <SoftShape position={[0, 2.65, 0]} scale={[0.18, 0.23, 0.18]} color={skin} />
    <SoftShape position={[0, 1.43, 0]} scale={[0.52, 0.25, 0.32]} color={clothes.bottomColor} />
    <mesh scale={[1, 1, 0.65]} castShadow receiveShadow><latheGeometry args={[outline, 48]} /><meshStandardMaterial color={clothes.topColor} roughness={0.82} /></mesh>
    <mesh position={[0, 2.58, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.7, 1]}><torusGeometry args={[0.22, 0.055, 12, 40]} /><meshStandardMaterial color={clothes.top === "top_02" ? "#fff3df" : clothes.topColor} roughness={0.9} /></mesh>
    {clothes.top === "top_01" && <SoftShape position={[0.22, 2.24, 0.335]} scale={[0.075, 0.09, 0.017]} color="#ead7ae" />}
    {clothes.top === "top_02" && <>
      {[-1, 1].map((side) => <SoftShape key={side} position={[side * 0.14, 2.43, 0.235]} rotation={[0, 0, side * -0.5]} scale={[0.11, 0.17, 0.035]} color="#fff3df" />)}
      {[2.24, 2.06, 1.88].map((y) => <SoftShape key={y} position={[0, y, 0.377]} scale={[0.024, 0.024, 0.014]} color="#f7eedc" />)}
    </>}
    {clothes.top === "top_03" && <>
      <SoftShape position={[0, 2.29, 0.326]} scale={[0.16, 0.24, 0.025]} color="#f3e9d8" />
      {[-1, 1].map((side) => <SoftShape key={side} position={[side * 0.13, 2.19, 0.364]} rotation={[0, 0, side * -0.16]} scale={[0.045, 0.38, 0.025]} color={clothes.topColor} />)}
      {[1.65, 1.83, 2.01].map((y) => <SoftShape key={y} position={[0, y, 0.374]} scale={[0.032, 0.032, 0.018]} color="#c7ae84" />)}
    </>}
    <GarmentDetails style={clothes.top} color={clothes.topColor} outline={outline} />
  </group>;
}
